// Archivo: src/hooks/useMovieDetails.ts
// Los tipos reflejan EXACTAMENTE lo que devuelve movies-service (MovieDetailsDTO):
// camelCase, arreglos planos y URLs de imagen ya completas (salvo images.*.filePath).
import { useState, useEffect, useCallback } from 'react';

export interface CastMember {
    id: number;
    name: string;
    character: string;
    profilePath: string | null; // URL completa
    order: number;
}

export interface CrewMember {
    id: number;
    name: string;
    job: string;
    department: string;
    profilePath: string | null; // URL completa
}

export interface MovieVideo {
    id: string;
    key: string;
    name: string;
    site: string;
    type: string;
    official: boolean;
    publishedAt: string;
}

export interface MovieImage {
    filePath: string; // ruta relativa de TMDB, p. ej. "/abc.jpg"
    width: number;
    height: number;
}

export interface MovieRecommendation {
    id: number;
    title: string;
    overview: string;
    releaseDate: string;
    posterPath: string | null; // URL completa
    voteAverage: number;
}

export interface WatchProvider {
    providerName: string;
    logoPath: string | null; // URL completa
}

export interface MovieDetails {
    id: number;
    title: string;
    overview: string;
    posterPath: string;
    releaseDate: string;
    rating: number;
    runtime?: number;
    budget?: number;
    revenue?: number;
    originalLanguage?: string;
    genres?: Array<{ id: number; name: string }>;
    credits?: { cast: CastMember[]; crew: CrewMember[] };
    videos?: MovieVideo[];
    images?: { backdrops: MovieImage[]; posters: MovieImage[] };
    recommendations?: MovieRecommendation[];
    watchProviders?: Record<string, { link: string; flatrate?: WatchProvider[] }>;
}

export const TMDB_IMG = (path: string, size: 'w300' | 'w500' | 'w780' | 'w1280' | 'original' = 'w780') =>
    `https://image.tmdb.org/t/p/${size}${path}`;

const youtubeOnly = (v: MovieVideo) => v.site === 'YouTube';
// Oficiales primero, luego los más recientes
const byOfficialThenDate = (a: MovieVideo, b: MovieVideo) =>
    Number(b.official) - Number(a.official) ||
    (b.publishedAt || '').localeCompare(a.publishedAt || '');

export const useMovieDetails = (movieId: number | null, token?: string | null) => {
    const [details, setDetails] = useState<MovieDetails | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDetails = useCallback(async (signal?: AbortSignal) => {
        if (!movieId) {
            setDetails(null);
            return;
        }

        setIsLoading(true);
        setError(null);
        setDetails(null);

        try {
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/movies/${movieId}/details`, {
                headers,
                credentials: 'include',
                signal
            });

            if (!response.ok) {
                throw new Error('No se pudo cargar el detalle de la película');
            }

            const result = await response.json();
            if (signal?.aborted) return;

            if (result.success) {
                setDetails(result.data);
            } else {
                throw new Error(result.message || 'Error desconocido');
            }
        } catch (err: any) {
            if (err?.name === 'AbortError' || signal?.aborted) return;
            setError(err.message || 'Error al cargar detalles');
            setDetails(null);
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, [movieId, token]);

    useEffect(() => {
        const controller = new AbortController();
        fetchDetails(controller.signal);
        return () => controller.abort();
    }, [fetchDetails]);

    // Helpers para UI
    const getDirector = () => details?.credits?.crew?.find(c => c.job === 'Director') || null;

    const getTopCast = (limit = 8) => details?.credits?.cast?.slice(0, limit) || [];

    const videos = (details?.videos || []).filter(youtubeOnly);

    const getTrailers = () => videos.filter(v => v.type === 'Trailer').sort(byOfficialThenDate);

    const getTeasers = () => videos.filter(v => v.type === 'Teaser').sort(byOfficialThenDate);

    // Clips y demás material extra (detrás de cámaras, featurettes, etc.)
    const getClips = () => videos.filter(v => v.type !== 'Trailer' && v.type !== 'Teaser').sort(byOfficialThenDate);

    const getBackdrops = (limit = 12) => details?.images?.backdrops?.slice(0, limit) || [];

    const getPosters = (limit = 15) => details?.images?.posters?.slice(0, limit) || [];

    const getRecommendations = (limit = 12) => details?.recommendations?.slice(0, limit) || [];

    const getWatchProviders = (country = 'MX') => details?.watchProviders?.[country]?.flatrate || [];

    const getYouTubeUrl = (key: string) => `https://www.youtube.com/watch?v=${key}`;
    const getYouTubeEmbedUrl = (key: string, autoplay = false) =>
        `https://www.youtube-nocookie.com/embed/${key}?rel=0${autoplay ? '&autoplay=1' : ''}`;
    const getYouTubeThumb = (key: string) => `https://i.ytimg.com/vi/${key}/hqdefault.jpg`;

    return {
        details,
        isLoading,
        error,
        refresh: () => fetchDetails(),
        // Helpers
        getDirector,
        getTopCast,
        getTrailers,
        getTeasers,
        getClips,
        getBackdrops,
        getPosters,
        getRecommendations,
        getWatchProviders,
        getYouTubeUrl,
        getYouTubeEmbedUrl,
        getYouTubeThumb
    };
};
