// Archivo: src/components/MovieDetailModal.tsx
"use client";

import { useEffect, useRef, useState } from 'react';
import { IMovie } from '@/interfaces/movie.interface';
import { useMovieDetails, TMDB_IMG } from '@/hooks/useMovieDetails';

interface MovieDetailModalProps {
    isOpen: boolean;
    movie: IMovie | null;
    onClose: () => void;
    token?: string | null;
    /** Abre otra película (p. ej. desde "Similares") en este mismo modal */
    onSelectMovie?: (movie: IMovie) => void;
}

type TabType = 'overview' | 'cast' | 'videos' | 'images' | 'recommendations';

const TAB_CONFIG: Record<TabType, { label: string; icon: React.ReactNode }> = {
    overview: { 
        label: 'Sinopsis', 
        icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg> 
    },
    cast: { 
        label: 'Reparto', 
        icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> 
    },
    videos: { 
        label: 'Videos', 
        icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 10.5l-7-5V6l7 5V13.5z" /></svg> 
    },
    images: { 
        label: 'Imágenes', 
        icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> 
    },
    recommendations: { 
        label: 'Similares', 
        icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762 1 1 0 011.02-.1zM10 12.5a1 1 0 01.96.76 8.135 8.135 0 01.25 3.362 1 1 0 01-.89.89c-.186-.086-.37-.174-.553-.255a1 1 0 11.166-.98 10.969 10.969 0 01.178 3.604 1 1 0 01-.89.89 8.104 8.104 0 01-3.296 0 1 1 0 01.06-.102l-1.618-1.618a1 1 0 00-1.51 1.243l.39.398a8.095 8.095 0 003.37 2.942 1 1 0 11.8 1.58 10.298 10.298 0 01-3.228.39 1 1 0 01-1-.99c.106-.368.218-.723.324-1.066l-1.67-1.67a1 1 0 011.414-1.516l1.447 1.446a1 1 0 01-.254 1.115l-.983.491a1 1 0 01-1.02 0z" /></svg> 
    },
};

export function MovieDetailModal({ isOpen, movie, onClose, token, onSelectMovie }: MovieDetailModalProps) {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);
    const focusableElementsRef = useRef<HTMLElement[]>([]);
    const [activeTab, setActiveTab] = useState<TabType>('overview');
    const [playingVideo, setPlayingVideo] = useState<string | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    const { 
        details, 
        isLoading: detailsLoading, 
        error: detailsError,
        refresh: refreshDetails,
        getDirector, 
        getTopCast, 
        getTrailers, 
        getTeasers, 
        getClips, 
        getBackdrops, 
        getPosters,
        getRecommendations,
        getWatchProviders,
        getYouTubeEmbedUrl,
        getYouTubeThumb
    } = useMovieDetails(movie?.id ?? null, token);

    // Al cambiar de película (p. ej. desde "Similares"): volver a Sinopsis y arriba
    useEffect(() => {
        setActiveTab('overview');
        setPlayingVideo(null);
        panelRef.current?.scrollTo({ top: 0 });
    }, [movie?.id]);

    // Detener el video al cambiar de pestaña
    useEffect(() => {
        if (activeTab !== 'videos') setPlayingVideo(null);
    }, [activeTab]);

    // Manejar foco y accesibilidad
    useEffect(() => {
        if (isOpen) {
            previousActiveElement.current = document.activeElement as HTMLElement;
            document.body.style.overflow = 'hidden';
            setActiveTab('overview');
            
            setTimeout(() => {
                modalRef.current?.focus();
                const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [role="tab"]'
                );
                focusableElementsRef.current = Array.from(focusable || []);
            }, 50);
        } else {
            document.body.style.overflow = '';
            previousActiveElement.current?.focus();
        }
        
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    // Trap focus dentro del modal
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }

            if (e.key === 'Tab') {
                const focusable = focusableElementsRef.current;
                if (focusable.length === 0) return;

                const firstElement = focusable[0];
                const lastElement = focusable[focusable.length - 1];

                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || !movie) return null;

    // Formatear fecha
    const formatDate = (dateStr: string) => {
        try {
            return new Date(dateStr).toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    const tmdbUrl = `https://www.themoviedb.org/movie/${movie.id}`;

    // Renderizado condicional por pestaña
    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <section aria-labelledby="overview-heading" className="space-y-6">
                        {/* Metadata */}
                        <section aria-labelledby="metadata-heading" className="bg-gray-800/50 border border-gray-700 rounded-xl p-5">
                            <h3 id="metadata-heading" className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                Información
                            </h3>
                            <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                <div>
                                    <dt className="text-gray-500">Fecha de estreno</dt>
                                    <dd className="text-white font-medium">{formatDate(movie.releaseDate)}</dd>
                                </div>
                                <div>
                                    <dt className="text-gray-500">Calificación</dt>
                                    <dd className="text-white font-medium flex items-center gap-1">
                                        <span className="text-yellow-400">⭐</span>
                                        {movie.rating.toFixed(1)} / 10
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-gray-500">ID TMDB</dt>
                                    <dd className="text-white font-medium font-mono">#{movie.id}</dd>
                                </div>
                                <div>
                                    <dt className="text-gray-500">Estado</dt>
                                    <dd className="text-white font-medium">
                                        {movie.releaseDate && new Date(movie.releaseDate) > new Date() ? 'Próximamente' : 'Estrenada'}
                                    </dd>
                                </div>
                                {(details?.runtime || details?.budget || details?.revenue || details?.originalLanguage) && (
                                    <>
                                        <div>
                                            <dt className="text-gray-500">Duración</dt>
                                            <dd className="text-white font-medium">{details?.runtime ? `${details.runtime} min` : 'N/A'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-gray-500">Presupuesto</dt>
                                            <dd className="text-white font-medium">${details?.budget?.toLocaleString() || 'N/A'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-gray-500">Ingresos</dt>
                                            <dd className="text-white font-medium">${details?.revenue?.toLocaleString() || 'N/A'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-gray-500">Idioma</dt>
                                            <dd className="text-white font-medium capitalize">{details?.originalLanguage?.toUpperCase() || 'N/A'}</dd>
                                        </div>
                                    </>
                                )}
                            </dl>
                        </section>

                        {/* Director */}
                        {getDirector() && (
                            <section className="bg-gray-800/50 border border-gray-700 rounded-xl p-5">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                    Director
                                </h3>
                                <p className="text-white font-medium">{getDirector()!.name}</p>
                            </section>
                        )}

                        {/* Proveedores de streaming */}
                        {getWatchProviders().length > 0 && (
                            <section className="bg-gray-800/50 border border-gray-700 rounded-xl p-5">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                    Dónde ver
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {getWatchProviders().slice(0, 8).filter(p => p.logoPath).map(provider => (
                                        <img
                                            key={provider.providerName}
                                            src={provider.logoPath!}
                                            alt={provider.providerName}
                                            title={provider.providerName}
                                            className="h-8 w-auto bg-white/10 rounded p-1"
                                            loading="lazy"
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Descripción completa */}
                        <section aria-labelledby="overview-heading">
                            <h3 id="overview-heading" className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                                Sinopsis
                            </h3>
                            <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
                                {movie.overview || 'No hay descripción disponible para esta película.'}
                            </div>
                        </section>
                    </section>
                );

            case 'cast':
                return (
                    <section aria-labelledby="cast-heading" className="space-y-6">
                        <h3 id="cast-heading" className="sr-only">Reparto y equipo</h3>
                        
                        {/* Director */}
                        {getDirector() && (
                            <section className="bg-gray-800/50 border border-gray-700 rounded-xl p-5">
                                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                    Director
                                </h4>
                                <div className="flex items-center gap-4">
                                    {getDirector()!.profilePath ? (
                                        <img
                                            src={getDirector()!.profilePath!}
                                            alt={getDirector()!.name}
                                            className="w-20 h-20 rounded-full object-cover border-2 border-gray-600"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center">
                                            <svg className="w-10 h-10 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-white font-medium">{getDirector()!.name}</p>
                                        <p className="text-gray-400 text-sm">Director</p>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Reparto principal */}
                        <section>
                            <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                Reparto Principal
                            </h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {getTopCast(10).map((actor, index) => (
                                    <article key={actor.id} className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden transition-transform hover:-translate-y-1">
                                        {actor.profilePath ? (
                                            <img
                                                src={actor.profilePath}
                                                alt={actor.name}
                                                className="w-full h-48 object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="w-full h-48 bg-gray-700 flex items-center justify-center">
                                                <svg className="w-12 h-12 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                                            </div>
                                        )}
                                        <div className="p-3">
                                            <p className="text-white font-medium text-sm line-clamp-1">{actor.name}</p>
                                            <p className="text-gray-400 text-xs line-clamp-1">{actor.character}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>

                        {/* Equipo técnico clave */}
                        {details?.credits?.crew && (
                            <section className="bg-gray-800/50 border border-gray-700 rounded-xl p-5">
                                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                                    Equipo Técnico Clave
                                </h4>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {['Original Music Composer', 'Director of Photography', 'Editor', 'Production Design'].map(job => {
                                        const member = details!.credits!.crew!.find(c => c.job === job);
                                        return member ? (
                                            <div key={job} className="bg-gray-700/50 rounded-lg p-3">
                                                <p className="text-gray-400 text-xs uppercase tracking-wider">{job}</p>
                                                <p className="text-white font-medium text-sm">{member.name}</p>
                                            </div>
                                        ) : null;
                                    })}
                                </div>
                            </section>
                        )}
                    </section>
                );

            case 'videos': {
                const groups = [
                    { key: 'trailers', title: 'Tráilers', color: 'text-red-400', items: getTrailers() },
                    { key: 'teasers', title: 'Avances', color: 'text-orange-400', items: getTeasers() },
                    { key: 'clips', title: 'Clips y extras', color: 'text-purple-400', items: getClips() }
                ].filter(g => g.items.length > 0);

                if (groups.length === 0) {
                    return (
                        <div className="text-center py-12 text-gray-400">
                            <svg className="mx-auto w-12 h-12 text-gray-600 mb-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" /></svg>
                            <p>No hay videos disponibles para esta película.</p>
                        </div>
                    );
                }

                const allVideos = groups.flatMap(g => g.items);
                const current = allVideos.find(v => v.key === playingVideo) || null;

                return (
                    <section aria-labelledby="videos-heading" className="space-y-6">
                        <h3 id="videos-heading" className="sr-only">Videos</h3>

                        {current && (
                            <div className="space-y-2">
                                <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-gray-700">
                                    <iframe
                                        key={current.key}
                                        src={getYouTubeEmbedUrl(current.key, true)}
                                        title={current.name}
                                        className="absolute inset-0 w-full h-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-white font-medium text-sm line-clamp-1">{current.name}</p>
                                    <button
                                        onClick={() => setPlayingVideo(null)}
                                        className="text-sm text-gray-400 hover:text-white underline flex-shrink-0"
                                    >
                                        Cerrar video
                                    </button>
                                </div>
                            </div>
                        )}

                        {groups.map(group => (
                            <section key={group.key}>
                                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <svg className={`w-5 h-5 ${group.color}`} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                                    {group.title} ({group.items.length})
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {group.items.map(video => (
                                        <button
                                            key={video.id}
                                            type="button"
                                            onClick={() => setPlayingVideo(video.key)}
                                            className={`text-left bg-gray-800/50 border rounded-xl overflow-hidden group focus:outline-none focus:ring-2 focus:ring-blue-500 ${playingVideo === video.key ? 'border-blue-500' : 'border-gray-700 hover:border-gray-500'}`}
                                            aria-label={`Reproducir: ${video.name}`}
                                        >
                                            <div className="relative aspect-video bg-gray-900">
                                                <img
                                                    src={getYouTubeThumb(video.key)}
                                                    alt=""
                                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                                    loading="lazy"
                                                />
                                                <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                                                    <span className="w-14 h-14 bg-red-600 group-hover:bg-red-700 rounded-full flex items-center justify-center shadow-lg">
                                                        <svg className="w-7 h-7 text-white ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                                                    </span>
                                                </span>
                                                {video.official && (
                                                    <span className="absolute top-2 left-2 text-xs bg-black/70 text-white px-2 py-0.5 rounded">Oficial</span>
                                                )}
                                            </div>
                                            <div className="p-3">
                                                <p className="text-white font-medium text-sm line-clamp-2">{video.name}</p>
                                                {video.publishedAt && (
                                                    <p className="text-gray-400 text-xs mt-1">{new Date(video.publishedAt).toLocaleDateString('es-MX')}</p>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </section>
                );
            }

            case 'images': {
                const backdrops = getBackdrops();
                const posters = getPosters();
                return (
                    <section aria-labelledby="images-heading" className="space-y-6">
                        <h3 id="images-heading" className="sr-only">Imágenes</h3>

                        <section>
                            <h4 className="text-lg font-semibold text-white mb-4">Fondos ({backdrops.length})</h4>
                            {backdrops.length === 0 ? (
                                <p className="text-center text-gray-400 py-8">No hay fondos disponibles</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {backdrops.map((img, index) => (
                                        <a
                                            key={img.filePath}
                                            href={TMDB_IMG(img.filePath, 'original')}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block bg-gray-800 rounded-xl overflow-hidden aspect-video focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            aria-label={`Abrir fondo ${index + 1} de ${movie.title} en tamaño completo`}
                                        >
                                            <img
                                                src={TMDB_IMG(img.filePath, 'w780')}
                                                alt={`Fondo ${index + 1} de ${movie.title}`}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                loading="lazy"
                                            />
                                        </a>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section>
                            <h4 className="text-lg font-semibold text-white mb-4">Pósters ({posters.length})</h4>
                            {posters.length === 0 ? (
                                <p className="text-center text-gray-400 py-8">No hay pósters disponibles</p>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {posters.map((img, index) => (
                                        <a
                                            key={img.filePath}
                                            href={TMDB_IMG(img.filePath, 'original')}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block bg-gray-800 rounded-xl overflow-hidden aspect-[2/3] focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            aria-label={`Abrir póster ${index + 1} de ${movie.title} en tamaño completo`}
                                        >
                                            <img
                                                src={TMDB_IMG(img.filePath, 'w300')}
                                                alt={`Póster ${index + 1} de ${movie.title}`}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                loading="lazy"
                                            />
                                        </a>
                                    ))}
                                </div>
                            )}
                        </section>
                    </section>
                );
            }

            case 'recommendations': {
                const recs = getRecommendations();

                if (recs.length === 0) {
                    return (
                        <div className="text-center py-12 text-gray-400">
                            <p>No hay películas similares disponibles.</p>
                        </div>
                    );
                }

                return (
                    <section aria-labelledby="rec-heading" className="space-y-4">
                        <h3 id="rec-heading" className="sr-only">Películas similares</h3>
                        {onSelectMovie && (
                            <p className="text-sm text-gray-400">Haz clic en una película para ver su detalle.</p>
                        )}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {recs.map(rec => {
                                const content = (
                                    <>
                                        <div className="aspect-[2/3] overflow-hidden bg-gray-700">
                                            {rec.posterPath ? (
                                                <img
                                                    src={rec.posterPath}
                                                    alt=""
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">Sin póster</div>
                                            )}
                                        </div>
                                        <div className="p-3">
                                            <p className="text-white font-medium text-sm line-clamp-1">{rec.title}</p>
                                            <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                                                <span className="text-yellow-400" aria-hidden="true">⭐</span>
                                                {rec.voteAverage ? rec.voteAverage.toFixed(1) : 'N/A'}
                                                {rec.releaseDate && <span className="ml-auto">{rec.releaseDate.slice(0, 4)}</span>}
                                            </p>
                                        </div>
                                    </>
                                );

                                return onSelectMovie ? (
                                    <button
                                        key={rec.id}
                                        type="button"
                                        onClick={() => onSelectMovie({
                                            id: rec.id,
                                            title: rec.title,
                                            overview: rec.overview,
                                            posterPath: rec.posterPath || '',
                                            releaseDate: rec.releaseDate,
                                            rating: rec.voteAverage || 0
                                        })}
                                        className="text-left bg-gray-800/50 border border-gray-700 hover:border-blue-500/60 rounded-xl overflow-hidden group focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        aria-label={`Ver detalle de ${rec.title}`}
                                    >
                                        {content}
                                    </button>
                                ) : (
                                    <article key={rec.id} className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden group">
                                        {content}
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                );
            }
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="movie-detail-title"
        >
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/80 transition-opacity backdrop-blur-sm"
                aria-hidden="true"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div
                    ref={modalRef}
                    tabIndex={-1}
                    className="relative w-full max-w-5xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden focus:outline-none max-h-[90vh] flex flex-col"
                >
                    {/* Header */}
                    <header className="flex items-center justify-between p-4 md:p-6 border-b border-gray-700 bg-gray-800/50 sticky top-0 z-10 flex-wrap gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                            {movie.posterPath && (
                                <img
                                    src={movie.posterPath}
                                    alt=""
                                    className="w-16 h-24 object-cover rounded-lg shadow-lg flex-shrink-0"
                                    loading="lazy"
                                />
                            )}
                            <div className="min-w-0">
                                <h2 id="movie-detail-title" className="text-xl md:text-2xl font-bold text-white truncate">
                                    {movie.title}
                                </h2>
                                <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                                    <span className="flex items-center gap-1 bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-600/30">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                        {movie.rating.toFixed(1)}
                                    </span>
                                    <span className="bg-gray-700 px-2 py-0.5 rounded-full">
                                        {formatDate(movie.releaseDate)}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="flex-shrink-0 p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                            aria-label="Cerrar detalle de película"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </header>

                    {/* Tabs Navigation */}
                    <nav className="border-b border-gray-700 bg-gray-800/50 sticky top-14 z-10" aria-label="Secciones de detalle">
                        <div className="flex overflow-x-auto px-4" role="tablist">
                            {(Object.keys(TAB_CONFIG) as TabType[]).map(tab => (
                                <button
                                    key={tab}
                                    role="tab"
                                    aria-selected={activeTab === tab}
                                    aria-controls={`${tab}-panel`}
                                    id={`${tab}-tab`}
                                    onClick={() => setActiveTab(tab)}
                                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-xl transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                                        activeTab === tab
                                            ? 'text-blue-400 bg-gray-900 border-b-2 border-blue-500'
                                            : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
                                    }`}
                                >
                                    {TAB_CONFIG[tab].icon}
                                    {TAB_CONFIG[tab].label}
                                </button>
                            ))}
                        </div>
                    </nav>

                    {/* Tab Panels */}
                    <div ref={panelRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6" role="tabpanel" id={`${activeTab}-panel`} aria-labelledby={`${activeTab}-tab`}>
                        {detailsLoading && activeTab !== 'overview' ? (
                            <div className="flex items-center justify-center py-12">
                                <svg className="animate-spin w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                <span className="sr-only">Cargando detalles...</span>
                            </div>
                        ) : detailsError && activeTab !== 'overview' ? (
                            <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg text-center" role="alert">
                                <p>{detailsError}</p>
                                <button onClick={refreshDetails} className="mt-2 underline">Reintentar</button>
                            </div>
                        ) : (
                            renderTabContent()
                        )}
                    </div>

                    {/* Footer Actions */}
                    <footer className="p-4 md:p-6 border-t border-gray-700 bg-gray-800/50 sticky bottom-0 z-10">
                        <div className="flex flex-wrap gap-3 justify-center">
                            <a
                                href={tmdbUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
                                Ver en TMDB
                            </a>
                            <button
                                onClick={onClose}
                                className="inline-flex items-center gap-2 px-5 py-3 bg-gray-700 text-gray-300 font-medium rounded-xl hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                Cerrar
                            </button>
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}