// Archivo: src/app/watchlist/page.tsx
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useWatchlist } from '@/hooks/useMovies';
import { useAuth } from '@/context/AuthContext';
import { MovieCard } from '@/components/MovieCard';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { IMovie } from '@/interfaces/movie.interface';

export default function WatchlistPage() {
    const { token, isAuthenticated, isLoading: authLoading } = useAuth();
    const { watchlist, isLoaded, remove, clear, count } = useWatchlist();
    const [selectedMovie, setSelectedMovie] = useState<IMovie | null>(null);
    const [confirmClear, setConfirmClear] = useState(false);

    if (authLoading || !isLoaded) {
        return (
            <main id="main-content" className="min-h-screen bg-gray-900 flex items-center justify-center">
                <p className="text-gray-400">Cargando...</p>
            </main>
        );
    }

    if (!isAuthenticated) {
        return (
            <main id="main-content" className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-white mb-4">Inicia sesión para ver tu watchlist</h1>
                    <Link
                        href="/login"
                        className="inline-block px-6 py-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                    >
                        Iniciar Sesión
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main id="main-content" className="min-h-screen bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8 flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Volver al catálogo
                        </Link>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2">
                            Mi <span className="text-purple-500">Watchlist</span>
                        </h1>
                        <p className="text-gray-400 text-lg" aria-live="polite">
                            {count === 1 ? '1 película guardada' : `${count} películas guardadas`}
                        </p>
                    </div>

                    {count > 0 && (
                        confirmClear ? (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-300">¿Vaciar toda la lista?</span>
                                <button
                                    onClick={() => { clear(); setConfirmClear(false); }}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                                >
                                    Sí, vaciar
                                </button>
                                <button
                                    onClick={() => setConfirmClear(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                                >
                                    Cancelar
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setConfirmClear(true)}
                                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                            >
                                Vaciar watchlist
                            </button>
                        )
                    )}
                </header>

                {count === 0 ? (
                    <div className="text-center py-16 bg-gray-800/50 border border-gray-700 rounded-xl">
                        <svg className="mx-auto w-16 h-16 text-gray-600 mb-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                        </svg>
                        <h2 className="text-2xl font-bold text-white mb-2">Tu watchlist está vacía</h2>
                        <p className="text-gray-400 mb-6">
                            Toca el corazón en cualquier película del catálogo para guardarla aquí.
                        </p>
                        <Link
                            href="/"
                            className="inline-block px-6 py-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                        >
                            Explorar películas
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {watchlist.map(movie => (
                            <MovieCard
                                key={movie.id}
                                movie={movie}
                                onClick={() => setSelectedMovie(movie)}
                                inWatchlist
                                onWatchlistToggle={() => remove(movie.id)}
                            />
                        ))}
                    </div>
                )}
            </div>

            <MovieDetailModal
                isOpen={!!selectedMovie}
                movie={selectedMovie}
                onClose={() => setSelectedMovie(null)}
                token={token}
                onSelectMovie={setSelectedMovie}
            />
        </main>
    );
}
