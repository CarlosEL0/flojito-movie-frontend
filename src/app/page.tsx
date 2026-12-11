// Archivo: src/app/page.tsx
"use client";

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMovies, useWatchlist } from '../hooks/useMovies';
import { MovieCard } from '../components/MovieCard';
import { MovieSkeleton } from '../components/MovieSkeleton';
import { MovieFilters } from '../components/MovieFilters';
import { useAuth } from '@/context/AuthContext';
import { PrivacyNoticeModal } from '@/components/PrivacyNoticeModal';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { UserProfileModal } from '@/components/UserProfile';
import { IMovie } from '@/interfaces/movie.interface';
import { BrandLogo } from '@/components/BrandLogo';
import { PosterBackdrop } from '@/components/PosterBackdrop';

// Componente para estado de carga inicial (evita hydration mismatch)
function LoadingShell() {
    return (
        <main id="main-content" className="min-h-screen bg-gray-950 flex items-center justify-center" suppressHydrationWarning>
            <div className="text-center animate-rise">
                <BrandLogo size="md" iconOnly className="animate-pulse" />
                <p className="mt-4 text-gray-400">Cargando...</p>
            </div>
        </main>
    );
}

// Componente para usuario no autenticado
function UnauthenticatedView({ onLoginSuccess }: { onLoginSuccess: () => void }) {
    return (
        <main id="main-content" className="relative min-h-screen flex flex-col overflow-hidden" suppressHydrationWarning>
            <PosterBackdrop dim="medium" />

            <header className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-6">
                <BrandLogo size="sm" />
                <Link
                    href="/login"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl backdrop-blur transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500"
                >
                    Iniciar sesión
                </Link>
            </header>

            <section className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 pb-16">
                <div className="max-w-3xl text-center animate-rise">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-fuchsia-200 bg-fuchsia-500/15 border border-fuchsia-400/30 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-fuchsia-400" aria-hidden="true" />
                        Miles de películas, un solo lugar
                    </span>
                    <h1 className="mt-6 text-4xl sm:text-6xl font-extrabold text-white leading-tight tracking-tight">
                        Bienvenido a{' '}
                        <span className="bg-gradient-to-r from-fuchsia-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                            Flojito Movies
                        </span>
                    </h1>
                    <p className="mt-6 text-lg sm:text-xl text-gray-200 max-w-2xl mx-auto">
                        Descubre estrenos y clásicos, mira tráilers, encuentra películas similares y guarda tus favoritas en tu Watchlist.
                    </p>

                    <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/login?mode=register"
                            className="inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-semibold text-white rounded-2xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-blue-600 shadow-xl shadow-purple-900/40 hover:brightness-110 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
                        >
                            Crear cuenta gratis
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                        </Link>
                        <Link
                            href="/login"
                            className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
                        >
                            Ya tengo cuenta
                        </Link>
                    </div>

                    <p className="mt-8 text-sm text-gray-300">
                        Antes de crear tu cuenta podrás leer y aceptar nuestro{' '}
                        <Link href="/aviso-de-privacidad" className="text-fuchsia-300 hover:text-fuchsia-200 underline">Aviso de Privacidad</Link>.
                    </p>
                </div>
            </section>
        </main>
    );
}

// Componente principal para usuario autenticado
function AuthenticatedContent({ 
    user, 
    logout, 
    moviesHook,
    watchlistHook,
    privacyStatus,
    onPrivacyAccept,
    showPrivacyModal,
    onClosePrivacyModal,
    token
}: {
    user: any;
    logout: () => void;
    moviesHook: ReturnType<typeof useMovies>;
    watchlistHook: ReturnType<typeof useWatchlist>;
    privacyStatus: any;
    onPrivacyAccept: (noticeId: number) => void;
    showPrivacyModal: boolean;
    onClosePrivacyModal: () => void;
    token: string | null;
}) {
    const router = useRouter();
    const { movies, isLoading, error, refresh } = moviesHook;
    const { count: watchlistCount, toggle: toggleWatchlist, isInWatchlist } = watchlistHook;
    
    // Estado para modal de detalle de película
    const [selectedMovie, setSelectedMovie] = useState<IMovie | null>(null);
    // Estado para modal de perfil
    const [showProfileModal, setShowProfileModal] = useState(false);
    
    const handleMovieClick = (movie: IMovie) => {
        setSelectedMovie(movie);
    };
    
    const closeMovieDetail = () => {
        setSelectedMovie(null);
    };
    
    const handleWatchlistToggle = (movie: IMovie) => {
        toggleWatchlist(movie);
    };
    
    const displayName: string = user?.fullName || user?.email || '';
    const firstName = displayName.split(/[\s@]/)[0];
    const initials = displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w: string) => w[0]?.toUpperCase())
        .join('') || '?';

    return (
        <main id="main-content" className="relative min-h-screen bg-gray-950 font-sans" suppressHydrationWarning>
            {/* Brillos de fondo decorativos */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] overflow-hidden" aria-hidden="true">
                <div className="absolute -top-32 left-1/4 w-[32rem] h-[32rem] rounded-full bg-fuchsia-600/15 blur-3xl" />
                <div className="absolute -top-40 right-0 w-[30rem] h-[30rem] rounded-full bg-blue-600/15 blur-3xl" />
            </div>

            {/* Barra superior */}
            <nav className="sticky top-0 z-30 bg-gray-950/70 backdrop-blur-xl border-b border-white/10" aria-label="Principal">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <Link href="/" aria-label="Flojito Movies, inicio" className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500">
                        <BrandLogo size="sm" />
                    </Link>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowProfileModal(true)}
                            className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 text-sm font-medium text-gray-200 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 transition-colors"
                            aria-label="Abrir mi perfil"
                        >
                            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-600 text-white text-xs font-bold flex items-center justify-center" aria-hidden="true">
                                {initials}
                            </span>
                            <span className="hidden sm:inline">Perfil</span>
                        </button>
                        <button
                            onClick={logout}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-300 rounded-full hover:text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            <span className="hidden sm:inline">Cerrar sesión</span>
                        </button>
                    </div>
                </div>
            </nav>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <header className="mb-8 animate-rise">
                    <p className="text-fuchsia-300 font-medium mb-2">Hola, {firstName} 👋</p>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                        ¿Qué vemos{' '}
                        <span className="bg-gradient-to-r from-fuchsia-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">hoy</span>?
                    </h1>
                    <p className="mt-3 text-gray-400 text-lg">
                        Busca, filtra y descubre tu próxima película en Flojito Movies.
                    </p>
                </header>

                {/* Filtros y búsqueda */}
                <MovieFilters
                    moviesHook={moviesHook}
                    watchlistCount={watchlistCount}
                    onToggleWatchlist={() => router.push('/watchlist')}
                />

                {/* ESTADO 1: Error */}
                {error && (
                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-6 rounded-lg text-center max-w-2xl mx-auto mb-8" role="alert">
                        <h2 className="text-2xl font-bold mb-2">¡Ups! Algo salió mal</h2>
                        <p>{error}</p>
                        <button
                            onClick={refresh}
                            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                        >
                            Reintentar
                        </button>
                    </div>
                )}

                {/* ESTADO 2 y 3: Loading y Success */}
                {!error && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {isLoading
                            ? Array.from({ length: 8 }).map((_, index) => (
                                <MovieSkeleton key={index} />
                            ))
                            : movies.map((movie) => (
                                <MovieCard 
                                    key={movie.id} 
                                    movie={movie} 
                                    onClick={() => handleMovieClick(movie)}
                                    inWatchlist={isInWatchlist(movie.id)}
                                    onWatchlistToggle={() => handleWatchlistToggle(movie)}
                                />
                            ))
                        }
                    </div>
                )}

                {movies.length === 0 && !isLoading && !error && (
                    <div className="text-center py-12 text-gray-400">
                        <p>No se encontraron películas con los filtros actuales.</p>
                        <button
                            onClick={moviesHook.clearFilters}
                            className="mt-4 px-4 py-2 text-sm font-medium text-blue-400 hover:text-blue-300 underline"
                        >
                            Limpiar filtros
                        </button>
                    </div>
                )}
            </div>

            {/* Modal de privacidad */}
            {/* Aviso nuevo o pendiente: hay que aceptarlo o salir (no se puede ignorar) */}
            <PrivacyNoticeModal
                isOpen={showPrivacyModal}
                notice={privacyStatus?.notice || null}
                onAccept={onPrivacyAccept}
                onClose={logout}
                declineLabel="No acepto y cerrar sesión"
                dismissible={false}
                intro="Actualizamos nuestro Aviso de Privacidad. Para seguir usando tu cuenta, léelo y acéptalo."
            />

            {/* Modal de detalle de película */}
            <MovieDetailModal
                isOpen={!!selectedMovie}
                movie={selectedMovie}
                onClose={closeMovieDetail}
                token={token}
                onSelectMovie={setSelectedMovie}
            />

            {/* Modal de perfil de usuario */}
            <UserProfileModal
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
            />
        </main>
    );
}

export default function Home() {
    const router = useRouter();
    const { token } = useAuth();
    
    // Usar los nuevos hooks
    const moviesHook = useMovies({ token });
    const watchlistHook = useWatchlist();
    
    const { 
        user, 
        isAuthenticated, 
        isLoading: authLoading, 
        privacyStatus, 
        logout,
        acceptPrivacyNotice,
        fetchPrivacyStatus
    } = useAuth();
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);

    // Verificar si debe mostrar modal de privacidad
    useEffect(() => {
        if (isAuthenticated && privacyStatus && !privacyStatus.hasAccepted && privacyStatus.notice) {
            setShowPrivacyModal(true);
        }
    }, [isAuthenticated, privacyStatus]);

    const handlePrivacyAccept = (noticeId: number) => {
        acceptPrivacyNotice(noticeId);
        setShowPrivacyModal(false);
    };

    const handleLoginSuccess = () => {
        moviesHook.refresh();
    };

    // Renderizado condicional SIN branches en el componente principal
    if (authLoading) {
        return <LoadingShell />;
    }

    if (!isAuthenticated) {
        return <UnauthenticatedView onLoginSuccess={handleLoginSuccess} />;
    }

    return (
        <AuthenticatedContent
            user={user}
            logout={logout}
            moviesHook={moviesHook}
            watchlistHook={watchlistHook}
            privacyStatus={privacyStatus}
            onPrivacyAccept={handlePrivacyAccept}
            showPrivacyModal={showPrivacyModal}
            onClosePrivacyModal={() => setShowPrivacyModal(false)}
            token={token}
        />
    );
}