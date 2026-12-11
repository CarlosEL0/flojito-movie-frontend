// Archivo: src/components/PrivacyNoticeModal.tsx
"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PrivacyNotice } from '@/interfaces/auth.interface';

interface PrivacyNoticeModalProps {
    isOpen: boolean;
    notice: PrivacyNotice | null;
    onAccept: (noticeId: number) => void;
    /** Se llama cuando la persona NO acepta (botón de rechazo, Escape u overlay si es descartable) */
    onClose: () => void;
    /** Texto del botón de rechazo */
    declineLabel?: string;
    /** Si es false, Escape y el clic fuera no cierran el modal: hay que aceptar o rechazar */
    dismissible?: boolean;
    /** Mensaje opcional encima del aviso (p. ej. "Actualizamos nuestro aviso") */
    intro?: string;
}

export function PrivacyNoticeModal({
    isOpen,
    notice,
    onAccept,
    onClose,
    declineLabel = 'Cancelar',
    dismissible = true,
    intro
}: PrivacyNoticeModalProps) {
    const [reachedEnd, setReachedEnd] = useState(false);
    const [isChecked, setIsChecked] = useState(false);
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Manejar foco y accesibilidad
    useEffect(() => {
        if (isOpen) {
            previousActiveElement.current = document.activeElement as HTMLElement;
            document.body.style.overflow = 'hidden';
            // La casilla nunca viene marcada (consentimiento libre e informado)
            setIsChecked(false);
            setReachedEnd(false);
            // Enfocar el modal
            setTimeout(() => modalRef.current?.focus(), 100);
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
                if (dismissible) onClose();
                return;
            }

            if (e.key === 'Tab') {
                const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );

                if (!focusableElements || focusableElements.length === 0) return;

                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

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
    }, [isOpen, onClose, dismissible]);

    if (!isOpen || !notice) return null;

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
            aria-describedby="privacy-modal-description"
        >
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/75 transition-opacity"
                aria-hidden="true"
                onClick={dismissible ? onClose : undefined}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div
                    ref={modalRef}
                    tabIndex={-1}
                    className="relative w-full max-w-3xl bg-gray-900 rounded-xl shadow-xl border border-gray-700 overflow-hidden focus:outline-none"
                >
                    {/* Header */}
                    <header className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-800/50">
                        <h2 id="privacy-modal-title" className="text-xl font-bold text-white">
                            {notice.title}
                        </h2>
                        <span className="text-sm text-gray-400 bg-gray-700 px-3 py-1 rounded-full">
                            Versión {notice.versionCode}
                        </span>
                    </header>

                    {/* Contenido con scroll */}
                    <div
                        ref={scrollContainerRef}
                        className="max-h-[60vh] overflow-y-auto p-6 space-y-6"
                        onScroll={(e) => {
                            const t = e.currentTarget;
                            if (t.scrollTop + t.clientHeight >= t.scrollHeight - 40) setReachedEnd(true);
                        }}
                        role="document"
                    >
                        {intro && (
                            <p className="bg-yellow-900/30 border border-yellow-700/60 text-yellow-100 rounded-lg p-4 font-medium" role="status">
                                {intro}
                            </p>
                        )}

                        {/* Resumen en lenguaje claro */}
                        <section aria-labelledby="summary-heading" className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-4">
                            <h3 id="summary-heading" className="text-lg font-semibold text-blue-300 mb-2 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Aviso simplificado (resumen en lenguaje claro)
                            </h3>
                            <p className="text-gray-300 text-base leading-relaxed whitespace-pre-wrap">{notice.summaryText}</p>
                            <p className="mt-3 text-sm">
                                <Link href="/aviso-de-privacidad" target="_blank" className="text-blue-300 underline hover:text-blue-200">
                                    Abrir el aviso integral en una página aparte
                                </Link>
                            </p>
                        </section>

                        {/* Video LSM opcional */}
                        {notice.lsmVideoUrl && (
                            <section aria-labelledby="lsm-heading" className="bg-purple-900/20 border border-purple-800/50 rounded-lg p-4">
                                <h3 id="lsm-heading" className="text-lg font-semibold text-purple-300 mb-2 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                    Video en Lengua de Señas Mexicana (LSM)
                                </h3>
                                <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden">
                                    <video
                                        controls
                                        className="w-full h-full"
                                        aria-label="Video explicativo del aviso de privacidad en Lengua de Señas Mexicana"
                                    >
                                        <source src={notice.lsmVideoUrl} type="video/mp4" />
                                        <track kind="captions" src={notice.lsmVideoUrl.replace('.mp4', '.vtt')} srcLang="es" label="Español" default />
                                        Tu navegador no soporta video HTML5.
                                    </video>
                                </div>
                            </section>
                        )}

                        {/* Texto completo */}
                        <section aria-labelledby="full-text-heading">
                            <h3 id="full-text-heading" className="text-lg font-semibold text-white mb-3">
                                Aviso de Privacidad integral
                            </h3>
                            <div
                                id="privacy-modal-description"
                                className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap text-sm"
                                role="article"
                            >
                                {notice.contentText}
                            </div>
                        </section>

                        <p className="text-center text-gray-500 text-sm">Fin del aviso de privacidad.</p>
                    </div>

                    {/* Footer con aceptación */}
                    <footer className="p-6 border-t border-gray-700 bg-gray-800/50 space-y-4">
                        {!reachedEnd && (
                            <p className="text-sm text-gray-400" aria-hidden="true">
                                ↓ Desplázate para leer el aviso completo
                            </p>
                        )}
                        <div className="flex items-start gap-3">
                            <input
                                type="checkbox"
                                id="privacy-accept"
                                checked={isChecked}
                                onChange={(e) => setIsChecked(e.target.checked)}
                                required
                                className="mt-1 h-5 w-5 text-blue-600 border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 cursor-pointer"
                                aria-describedby="accept-description"
                            />
                            <label htmlFor="privacy-accept" className="text-gray-300 cursor-pointer leading-relaxed">
                                <span className="font-medium text-white">He leído y entiendo</span> el Aviso de Privacidad 
                                <span className="font-medium text-white">y doy mi consentimiento</span> para el tratamiento de mis datos personales según lo descrito.
                                <span id="accept-description" className="sr-only">Casilla de verificación requerida para continuar</span>
                            </label>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-300 bg-gray-700 border border-gray-600 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                            >
                                {declineLabel}
                            </button>
                            <button
                                onClick={() => {
                                    if (isChecked) {
                                        onAccept(notice.noticeId);
                                    }
                                }}
                                disabled={!isChecked}
                                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Aceptar y continuar
                            </button>
                        </div>

                        <p className="text-xs text-gray-500 text-center">
                            Al aceptar guardamos la versión del aviso, la fecha y hora, tu IP y tu navegador como prueba de tu consentimiento. Puedes revocarlo cuando quieras desde "Perfil".
                        </p>
                    </footer>
                </div>
            </div>
        </div>
    );
}