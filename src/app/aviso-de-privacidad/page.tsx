// Archivo: src/app/aviso-de-privacidad/page.tsx
// Página PÚBLICA del aviso de privacidad integral vigente.
// LFPDPPP art. 16, fr. II: el aviso simplificado debe señalar el sitio
// donde se puede consultar el aviso integral.
"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PrivacyNotice } from '@/interfaces/auth.interface';

const API_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:4000/api';

export default function PrivacyNoticePage() {
    const [notice, setNotice] = useState<PrivacyNotice | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API_URL}/privacy/notice/active`)
            .then(r => r.json())
            .then(data => {
                if (data.success && data.data) setNotice(data.data);
                else setError(data.message || 'No hay un aviso de privacidad vigente.');
            })
            .catch(() => setError('No se pudo cargar el aviso de privacidad. Inténtalo más tarde.'))
            .finally(() => setLoading(false));
    }, []);

    const effective = notice?.effectiveDate
        ? new Date(notice.effectiveDate).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
        : '';

    return (
        <main id="main-content" className="min-h-screen bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <article className="max-w-3xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                >
                    ← Volver al inicio
                </Link>

                {loading && <p className="text-gray-400">Cargando aviso de privacidad...</p>}

                {error && (
                    <p className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg" role="alert">{error}</p>
                )}

                {notice && (
                    <>
                        <header className="mb-8">
                            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">{notice.title}</h1>
                            <p className="text-gray-400">
                                Versión <strong className="text-white">{notice.versionCode}</strong>
                                {effective && <> · Vigente desde el <strong className="text-white">{effective}</strong></>}
                            </p>
                        </header>

                        <section aria-labelledby="simplificado" className="bg-blue-900/20 border border-blue-800/50 rounded-xl p-6 mb-8">
                            <h2 id="simplificado" className="text-xl font-semibold text-blue-300 mb-3">
                                Resumen en lenguaje claro
                            </h2>
                            <p className="text-gray-200 text-lg leading-relaxed whitespace-pre-wrap">{notice.summaryText}</p>
                        </section>

                        {notice.lsmVideoUrl && (
                            <section aria-labelledby="lsm" className="bg-purple-900/20 border border-purple-800/50 rounded-xl p-6 mb-8">
                                <h2 id="lsm" className="text-xl font-semibold text-purple-300 mb-3">
                                    Video en Lengua de Señas Mexicana (LSM)
                                </h2>
                                <video controls className="w-full rounded-lg" aria-label="Aviso de privacidad en Lengua de Señas Mexicana">
                                    <source src={notice.lsmVideoUrl} type="video/mp4" />
                                    <track kind="captions" src={notice.lsmVideoUrl.replace('.mp4', '.vtt')} srcLang="es" label="Español" default />
                                </video>
                            </section>
                        )}

                        <section aria-labelledby="integral">
                            <h2 id="integral" className="text-xl font-semibold text-white mb-3">Aviso de Privacidad integral</h2>
                            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{notice.contentText}</div>
                        </section>
                    </>
                )}
            </article>
        </main>
    );
}
