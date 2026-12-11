// Archivo: src/components/MovieFilters.tsx
"use client";

import { useState, useRef, useEffect } from 'react';
import { Genre, UseMoviesReturn, UseMoviesOptions } from '@/hooks/useMovies';

interface MovieFiltersProps {
    moviesHook: UseMoviesReturn;
    watchlistCount: number;
    onToggleWatchlist: () => void;
}

export function MovieFilters({ moviesHook, watchlistCount, onToggleWatchlist }: MovieFiltersProps) {
    const { 
        genres, 
        selectedGenre, 
        setGenre, 
        searchQuery, 
        setSearch, 
        sortBy, 
        setSortBy, 
        minRating, 
        setMinRating,
        clearFilters,
        currentPage,
        totalPages,
        totalResults,
        setPage,
        isLoading
    } = moviesHook;

    const [isGenreOpen, setIsGenreOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const genreButtonRef = useRef<HTMLDivElement>(null);
    const sortButtonRef = useRef<HTMLDivElement>(null);

    // Cerrar dropdowns al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (genreButtonRef.current && !genreButtonRef.current.contains(e.target as Node)) {
                setIsGenreOpen(false);
            }
            if (sortButtonRef.current && !sortButtonRef.current.contains(e.target as Node)) {
                setIsSortOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const sortOptions = [
        { value: 'popularity.desc', label: 'Más populares' },
        { value: 'vote_average.desc', label: 'Mejor valoradas' },
        { value: 'release_date.desc', label: 'Más recientes' },
        { value: 'title.asc', label: 'Título (A-Z)' }
    ];

    const ratingOptions = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    const hasActiveFilters = selectedGenre?.id || searchQuery || sortBy !== 'popularity.desc' || minRating > 0;

    return (
        <section 
            className="mb-8" 
            aria-labelledby="filters-heading"
        >
            <h2 id="filters-heading" className="sr-only">Filtros y búsqueda</h2>
            
            {/* Barra principal de búsqueda + watchlist */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <label htmlFor="search-input" className="sr-only">Buscar películas</label>
                    <svg 
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24" 
                        aria-hidden="true"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        id="search-input"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por título..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        aria-describedby="search-hint"
                    />
                    <span id="search-hint" className="sr-only">Escribe para filtrar películas por título</span>
                </div>

                <button
                    onClick={onToggleWatchlist}
                    className="flex items-center gap-2 px-5 py-3 bg-purple-600 text-white font-medium rounded-xl hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors whitespace-nowrap"
                    aria-label={`Ver watchlist (${watchlistCount} películas)`}
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                    </svg>
                    <span>Watchlist</span>
                    {watchlistCount > 0 && (
                        <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold">
                            {watchlistCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Filtros avanzados */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
                {/* Dropdown Géneros */}
                <div className="relative" ref={genreButtonRef}>
                    <button
                        type="button"
                        onClick={() => setIsGenreOpen(!isGenreOpen)}
                        className={`w-full sm:w-48 flex items-center justify-between px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${isGenreOpen ? 'border-blue-500' : ''}`}
                        aria-haspopup="listbox"
                        aria-expanded={isGenreOpen}
                        aria-label="Filtrar por género"
                    >
                        <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        <span className="flex-1 text-left truncate">
                            {selectedGenre?.id ? genres.find(g => g.id === selectedGenre.id)?.name : 'Todos los géneros'}
                        </span>
                        <svg className={`w-5 h-5 ml-2 text-gray-400 transition-transform ${isGenreOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {isGenreOpen && (
                        <ul 
                            role="listbox" 
                            aria-label="Seleccionar género"
                            className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-600 rounded-xl shadow-xl overflow-hidden z-20 max-h-60 overflow-y-auto"
                        >
                            <li>
                                <button
                                    role="option"
                                    aria-selected={!selectedGenre?.id}
                                    onClick={() => { setGenre(null); setIsGenreOpen(false); }}
                                    className={`w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors ${!selectedGenre?.id ? 'bg-blue-600/20 text-blue-400' : 'text-white'}`}
                                >
                                    <span className="flex items-center gap-2">
                                        {!selectedGenre?.id && <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                        Todos los géneros
                                    </span>
                                </button>
                            </li>
                            {genres.map(genre => (
                                <li key={genre.id}>
                                    <button
                                        role="option"
                                        aria-selected={selectedGenre?.id === genre.id}
                                        onClick={() => { setGenre(genre.id); setIsGenreOpen(false); }}
                                        className={`w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors ${selectedGenre?.id === genre.id ? 'bg-blue-600/20 text-blue-400' : 'text-white'}`}
                                    >
                                        <span className="flex items-center gap-2">
                                            {selectedGenre?.id === genre.id && <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                            {genre.name}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Dropdown Ordenar */}
                <div className="relative" ref={sortButtonRef}>
                    <button
                        type="button"
                        onClick={() => setIsSortOpen(!isSortOpen)}
                        className={`w-full sm:w-48 flex items-center justify-between px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${isSortOpen ? 'border-blue-500' : ''}`}
                        aria-haspopup="listbox"
                        aria-expanded={isSortOpen}
                        aria-label="Ordenar por"
                    >
                        <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4 4m0-4l-4 4" />
                        </svg>
                        <span className="flex-1 text-left truncate">
                            {sortOptions.find(o => o.value === sortBy)?.label}
                        </span>
                        <svg className={`w-5 h-5 ml-2 text-gray-400 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {isSortOpen && (
                        <ul 
                            role="listbox" 
                            aria-label="Seleccionar orden"
                            className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-600 rounded-xl shadow-xl overflow-hidden z-20"
                        >
                            {sortOptions.map(option => (
                                <li key={option.value}>
                                    <button
                                        role="option"
                                        aria-selected={sortBy === option.value}
                                        onClick={() => { setSortBy(option.value as UseMoviesOptions['sortBy']); setIsSortOpen(false); }}
                                        className={`w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors ${sortBy === option.value ? 'bg-blue-600/20 text-blue-400' : 'text-white'}`}
                                    >
                                        <span className="flex items-center gap-2">
                                            {sortBy === option.value && <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                            {option.label}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Rating mínimo */}
                <div className="relative flex-1 min-w-[200px]">
                    <label htmlFor="min-rating" className="sr-only">Calificación mínima</label>
                    <input
                        id="min-rating"
                        type="range"
                        min="0"
                        max="10"
                        step="1"
                        value={minRating}
                        onChange={(e) => setMinRating(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        aria-label={`Calificación mínima: ${minRating > 0 ? minRating + '/10' : 'Sin filtro'}`}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Sin filtro</span>
                        <span>{minRating > 0 ? `⭐ ${minRating}+` : 'Cualquiera'}</span>
                    </div>
                </div>
            </div>

            {/* Info de resultados + limpiar filtros */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <p className="text-sm text-gray-400" aria-live="polite">
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/></svg>
                            Cargando...
                        </span>
                    ) : (
                        <>
                            Mostrando <strong>{moviesHook.movies.length}</strong> de <strong>{totalResults}</strong> películas
                            {currentPage > 1 && <span> (página {currentPage} de {totalPages})</span>}
                        </>
                    )}
                </p>

                {hasActiveFilters && (
                    <button
                        onClick={clearFilters}
                        className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors whitespace-nowrap"
                    >
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Limpiar filtros
                    </button>
                )}
            </div>

            {/* Paginación */}
            {!isLoading && totalPages > 1 && (
                <nav 
                    className="mt-6 flex flex-wrap items-center justify-center gap-2" 
                    aria-label="Paginación"
                >
                    <button
                        onClick={() => setPage(currentPage - 1)}
                        disabled={currentPage === 1 || isLoading}
                        className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
                        aria-label="Página anterior"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <div className="flex items-center gap-1" role="group" aria-label="Páginas">
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNum: number;
                            if (totalPages <= 5) {
                                pageNum = i + 1;
                            } else if (currentPage <= 3) {
                                pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                            } else {
                                pageNum = currentPage - 2 + i;
                            }
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setPage(pageNum)}
                                    className={`w-10 h-10 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                                        currentPage === pageNum
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                    }`}
                                    aria-label={`Página ${pageNum}`}
                                    aria-current={currentPage === pageNum ? 'page' : undefined}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => setPage(currentPage + 1)}
                        disabled={currentPage === totalPages || isLoading}
                        className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
                        aria-label="Página siguiente"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </nav>
            )}
        </section>
    );
}