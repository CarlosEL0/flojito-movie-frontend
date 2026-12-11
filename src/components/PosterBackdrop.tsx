// Archivo: src/components/PosterBackdrop.tsx
// Fondo decorativo: mosaico de pósters populares que se desplaza lentamente,
// cubierto por un degradado oscuro. Es puramente decorativo (aria-hidden) y la
// animación se desactiva con prefers-reduced-motion (ver globals.css).
"use client";

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:4000/api';
const COLUMNS = 6;
const CACHE_KEY = 'flojito_backdrop_posters';

export function PosterBackdrop({ dim = 'strong' }: { dim?: 'strong' | 'medium' }) {
    const [posters, setPosters] = useState<string[]>([]);

    useEffect(() => {
        // Reutilizar los pósters de esta sesión para no repetir la petición
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
            try { setPosters(JSON.parse(cached)); return; } catch { /* continuar */ }
        }

        const controller = new AbortController();
        Promise.all([1, 2].map(page =>
            fetch(`${API_URL}/movies/popular?page=${page}`, { signal: controller.signal })
                .then(r => r.json())
                .then(d => (d.success ? d.data : []) as Array<{ posterPath: string }>)
                .catch(() => [])
        )).then(pages => {
            const urls = pages.flat()
                .map(m => m.posterPath)
                .filter(Boolean)
                // w500 -> w342: más ligero para un fondo
                .map(u => u.replace('/w500/', '/w342/'));
            if (urls.length) {
                setPosters(urls);
                sessionStorage.setItem(CACHE_KEY, JSON.stringify(urls));
            }
        });
        return () => controller.abort();
    }, []);

    // Repartir los pósters en columnas
    const columns = Array.from({ length: COLUMNS }, (_, c) => posters.filter((_, i) => i % COLUMNS === c));

    return (
        <div className="absolute inset-0 overflow-hidden bg-gray-950" aria-hidden="true">
            {posters.length > 0 && (
                <div className={`absolute -inset-x-20 -inset-y-40 flex gap-4 -rotate-6 scale-110 ${dim === 'strong' ? 'opacity-60' : 'opacity-80'}`}>
                    {columns.map((col, c) => (
                        <div key={c} className="flex-1 min-w-[110px] overflow-hidden">
                            <div className={`flex flex-col gap-4 ${c % 2 === 0 ? 'animate-poster-up' : 'animate-poster-down'}`}>
                                {/* Duplicado para que el bucle sea continuo */}
                                {[...col, ...col].map((src, i) => (
                                    <img
                                        key={i}
                                        src={src}
                                        alt=""
                                        className="w-full aspect-[2/3] object-cover rounded-xl shadow-2xl"
                                        loading="lazy"
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Capas de color para legibilidad (contraste WCAG del contenido encima) */}
            <div className={`absolute inset-0 ${dim === 'strong' ? 'bg-gray-950/75' : 'bg-gray-950/45'}`} />
            <div className={`absolute inset-0 bg-gradient-to-t from-gray-950 ${dim === 'strong' ? 'via-gray-950/40 to-gray-950/70' : 'via-gray-950/20 to-gray-950/50'}`} />
            {dim === 'medium' && (
                /* Viñeta central: oscurece detrás del texto sin tapar los bordes */
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,7,18,0.85)_0%,rgba(3,7,18,0.4)_55%,transparent_80%)]" />
            )}
            <div className="absolute -top-40 -left-40 w-[36rem] h-[36rem] rounded-full bg-fuchsia-600/20 blur-3xl" />
            <div className="absolute -bottom-40 -right-40 w-[36rem] h-[36rem] rounded-full bg-blue-600/20 blur-3xl" />
        </div>
    );
}
