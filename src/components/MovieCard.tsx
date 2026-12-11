// Archivo: src/components/MovieCard.tsx
import { IMovie } from '../interfaces/movie.interface';

interface Props {
    movie: IMovie;
    onClick?: () => void;
    inWatchlist?: boolean;
    onWatchlistToggle?: () => void;
}

export const MovieCard = ({ movie, onClick, inWatchlist = false, onWatchlistToggle }: Props) => {
    const isInteractive = !!onClick;

    const handleClick = () => {
        if (onClick) onClick();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (isInteractive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onClick();
        }
    };

    return (
        <article 
            className={`bg-gray-800 rounded-xl overflow-hidden shadow-lg transition-all duration-300 flex flex-col h-full border border-gray-700 ${
                isInteractive 
                    ? 'hover:shadow-2xl hover:border-blue-500/50 cursor-pointer transform hover:-translate-y-1' 
                    : 'hover:shadow-2xl'
            }`}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            tabIndex={isInteractive ? 0 : undefined}
            role={isInteractive ? 'button' : undefined}
            aria-label={isInteractive ? `Ver detalle de ${movie.title}` : undefined}
        >
            {/* Imagen optimizada */}
            <div className="relative aspect-[2/3] overflow-hidden">
                {movie.posterPath ? (
                    <img 
                        src={movie.posterPath} 
                        alt={`Póster de ${movie.title}`}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-900 flex items-center justify-center text-gray-500">
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 002-2v8a2 2 0 002 2z" />
                        </svg>
                    </div>
                )}
                {/* Badge de rating en la imagen */}
                <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm text-white px-2 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                    <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    {movie.rating.toFixed(1)}
                </div>
                
                {/* Botón Watchlist en la imagen */}
                {onWatchlistToggle && (
                    <button
                        type="button"
                        data-watchlist-btn
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onWatchlistToggle();
                        }}
                        onKeyDown={(e) => e.stopPropagation()}
                        className={`absolute bottom-3 left-3 p-2 rounded-full bg-black/60 backdrop-blur-sm hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                            inWatchlist ? 'text-red-500' : 'text-white'
                        }`}
                        aria-label={inWatchlist ? `Quitar ${movie.title} de watchlist` : `Agregar ${movie.title} a watchlist`}
                        aria-pressed={inWatchlist}
                        title={inWatchlist ? 'Quitar de watchlist' : 'Agregar a watchlist'}
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                        </svg>
                    </button>
                )}
            </div>

            <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1" title={movie.title}>
                    {movie.title}
                </h3>
                <div className="flex justify-between items-center mb-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        {movie.releaseDate || 'N/D'}
                    </span>
                    <span className="bg-blue-600 text-white px-2 py-1 rounded font-bold flex items-center gap-1">
                        <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        {movie.rating.toFixed(1)}
                    </span>
                </div>
                <p className="text-gray-300 text-sm line-clamp-3 flex-grow">
                    {movie.overview || 'Sin descripción disponible.'}
                </p>
                
                {/* Indicador visual de interactividad */}
                {isInteractive && (
                    <div className="mt-4 pt-4 border-t border-gray-700/50 flex items-center justify-center gap-2 text-gray-500 text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Click para ver detalle
                    </div>
                )}
            </div>
        </article>
    );
};