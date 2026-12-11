// Archivo: src/hooks/useMovies.ts
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { IMovie, IMoviesResponse } from '../interfaces/movie.interface';

export interface Genre {
    id: number;
    name: string;
}

export interface UseMoviesOptions {
    token?: string | null;
    page?: number;
    genreId?: number | null;
    searchQuery?: string;
    minRating?: number;
    sortBy?: 'popularity.desc' | 'vote_average.desc' | 'release_date.desc' | 'title.asc';
}

export interface UseMoviesReturn {
    movies: IMovie[];
    isLoading: boolean;
    error: string | null;
    genres: Genre[];
    currentPage: number;
    totalPages: number;
    totalResults: number;
    setPage: (page: number) => void;
    setGenre: (genreId: number | null) => void;
    setSearch: (query: string) => void;
    setSortBy: (sort: UseMoviesOptions['sortBy']) => void;
    setMinRating: (rating: number) => void;
    refresh: () => void;
    clearFilters: () => void;
    selectedGenre: Genre | null;
    // Estados internos expuestos para UI
    searchQuery: string;
    sortBy: UseMoviesOptions['sortBy'];
    minRating: number;
    token?: string | null;
}

const GENRES_CACHE_KEY = 'tmdb_genres_cache';
const GENRES_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 horas

export const useMovies = (options: UseMoviesOptions = {}): UseMoviesReturn => {
    const { token, page: initialPage = 1 } = options;
    
    // Estados
    const [movies, setMovies] = useState<IMovie[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [genres, setGenres] = useState<Genre[]>([]);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [totalPages, setTotalPages] = useState(1);
    const [totalResults, setTotalResults] = useState(0);
    
    // Filtros
    const [genreId, setGenreId] = useState<number | null>(options.genreId ?? null);
    const [searchQuery, setSearchQuery] = useState(options.searchQuery ?? '');
    const [sortBy, setSortByState] = useState<UseMoviesOptions['sortBy']>(options.sortBy ?? 'popularity.desc');
    const [minRating, setMinRatingState] = useState(options.minRating ?? 0);

    // Búsqueda con debounce: no hacer una petición por cada tecla
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
        return () => clearTimeout(t);
    }, [searchQuery]);

    // Cargar géneros (con cache)
    const loadGenres = useCallback(async () => {
        try {
            // Intentar cache primero
            const cached = typeof window !== 'undefined' ? localStorage.getItem(GENRES_CACHE_KEY) : null;
            if (cached) {
                const { data, timestamp } = JSON.parse(cached);
                if (Date.now() - timestamp < GENRES_CACHE_DURATION) {
                    setGenres(data);
                    return;
                }
            }

            // Fetch fresco
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/movies/genres`, {
                headers,
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success && result.data) {
                    setGenres(result.data);
                    if (typeof window !== 'undefined') {
                        localStorage.setItem(GENRES_CACHE_KEY, JSON.stringify({
                            data: result.data,
                            timestamp: Date.now()
                        }));
                    }
                }
            }
        } catch (err) {
            console.warn('No se pudieron cargar géneros:', err);
        }
    }, [token]);

    useEffect(() => {
        loadGenres();
    }, [loadGenres]);

    // Controla peticiones en vuelo para que una respuesta vieja no pise a la nueva
    const abortRef = useRef<AbortController | null>(null);

    // Fetch películas con filtros
    const fetchMovies = useCallback(async () => {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        setIsLoading(true);
        setError(null);

        try {
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const params = new URLSearchParams({
                page: currentPage.toString(),
                sort_by: sortBy || 'popularity.desc',
                ...(genreId && { genre_id: genreId.toString() }),
                ...(debouncedSearch.trim() && { query: debouncedSearch.trim() }),
                ...(minRating > 0 && { min_rating: minRating.toString() })
            });

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/movies/popular?${params}`, {
                headers,
                credentials: 'include',
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error('No se pudo conectar con el API Gateway');
            }

            const result: IMoviesResponse & {
                totalPages?: number;
                totalResults?: number;
                total_pages?: number;
                total_results?: number;
            } = await response.json();

            if (controller.signal.aborted) return;

            if (result.success) {
                setMovies(result.data);
                // El backend responde en camelCase (totalPages / totalResults)
                setTotalPages(result.totalPages ?? result.total_pages ?? 1);
                setTotalResults(result.totalResults ?? result.total_results ?? result.data.length);
            } else {
                throw new Error(result.message || 'Error desconocido en el servidor');
            }
        } catch (err: any) {
            if (err?.name === 'AbortError' || controller.signal.aborted) return;
            setError(err.message || 'Ocurrió un error al cargar las películas. Intenta de nuevo más tarde.');
            setMovies([]);
            setTotalPages(1);
            setTotalResults(0);
        } finally {
            if (!controller.signal.aborted) setIsLoading(false);
        }
    }, [token, currentPage, genreId, debouncedSearch, sortBy, minRating]);

    useEffect(() => {
        fetchMovies();
        return () => abortRef.current?.abort();
    }, [fetchMovies]);

    // Handlers
    const setPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const setGenre = (id: number | null) => {
        setGenreId(id);
        setCurrentPage(1);
    };

    const setSearch = (query: string) => {
        setSearchQuery(query);
        setCurrentPage(1);
    };

    const setSortBy = (sort: UseMoviesOptions['sortBy']) => {
        setSortByState(sort);
        setCurrentPage(1);
    };

    const setMinRating = (rating: number) => {
        setMinRatingState(Math.max(0, Math.min(10, rating)));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setGenreId(null);
        setSearchQuery('');
        setSortByState('popularity.desc');
        setMinRatingState(0);
        setCurrentPage(1);
    };

    // Géneros seleccionados para UI
    const selectedGenre = useMemo(() => genres.find(g => g.id === genreId) ?? null, [genres, genreId]);

    return {
        movies,
        isLoading,
        error,
        genres,
        currentPage,
        totalPages,
        totalResults,
        setPage,
        setGenre,
        setSearch,
        setSortBy,
        setMinRating,
        refresh: fetchMovies,
        clearFilters,
        selectedGenre,
        searchQuery,
        sortBy,
        minRating,
        token
    };
};

// Hook para Watchlist (localStorage)
const WATCHLIST_KEY = 'flojito_watchlist';

export const useWatchlist = () => {
    const [watchlist, setWatchlist] = useState<IMovie[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const stored = localStorage.getItem(WATCHLIST_KEY);
            if (stored) {
                setWatchlist(JSON.parse(stored));
            }
        } catch (e) {
            console.warn('Error cargando watchlist:', e);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    const save = (list: IMovie[]) => {
        setWatchlist(list);
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
    };

    const add = (movie: IMovie) => {
        if (!watchlist.find(m => m.id === movie.id)) {
            save([...watchlist, movie]);
        }
    };

    const remove = (movieId: number) => {
        save(watchlist.filter(m => m.id !== movieId));
    };

    const toggle = (movie: IMovie) => {
        if (watchlist.find(m => m.id === movie.id)) {
            remove(movie.id);
        } else {
            add(movie);
        }
    };

    const isInWatchlist = (movieId: number) => watchlist.some(m => m.id === movieId);

    const clear = () => save([]);

    return {
        watchlist,
        isLoaded,
        add,
        remove,
        toggle,
        isInWatchlist,
        clear,
        count: watchlist.length
    };
};