// Archivo: src/app/login/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { PrivacyNoticeModal } from '@/components/PrivacyNoticeModal';
import { PosterBackdrop } from '@/components/PosterBackdrop';
import { BrandLogo } from '@/components/BrandLogo';
import { Suspense } from 'react';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login, register, privacyNotice, fetchActiveNotice } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);
    const [pendingRegistration, setPendingRegistration] = useState<{email: string, password: string, fullName: string} | null>(null);

    const redirectTo = searchParams.get('redirect') || '/';
    const initialMode = searchParams.get('mode');

    // Detectar modo inicial (login/register)
    useEffect(() => {
        if (initialMode === 'register') {
            setIsLogin(false);
        }
    }, [initialMode]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        if (isLogin) {
            // Login directo
            const result = await login(email, password);
            setIsLoading(false);

            if (result.success) {
                router.push(redirectTo);
                router.refresh();
            } else {
                setError(result.message || 'Error en la autenticación');
            }
        } else {
            // Registro: primero validar, luego mostrar modal de privacidad
            if (password.length < 8) {
                setIsLoading(false);
                setError('La contraseña debe tener al menos 8 caracteres');
                return;
            }

            if (!fullName.trim() || !email.trim()) {
                setIsLoading(false);
                setError('Escribe tu nombre completo y tu correo electrónico');
                return;
            }

            // El aviso debe mostrarse ANTES de recabar los datos (LFPDPPP art. 16)
            if (!privacyNotice) {
                await fetchActiveNotice();
                setIsLoading(false);
                setError('No se pudo cargar el Aviso de Privacidad. Inténtalo de nuevo.');
                return;
            }

            // Guardar datos pendientes y mostrar modal
            setPendingRegistration({ email, password, fullName });
            setShowPrivacyModal(true);
            setIsLoading(false);
        }
    };

    const handlePrivacyAccept = async (noticeId: number) => {
        if (!pendingRegistration) return;
        
        setIsLoading(true);
        setShowPrivacyModal(false);

        try {
            // Registro + consentimiento en una sola operación del servidor
            const result = await register(
                pendingRegistration.email,
                pendingRegistration.password,
                pendingRegistration.fullName,
                noticeId
            );
            
            setIsLoading(false);
            setPendingRegistration(null);

            if (result.success) {
                router.push(redirectTo);
                router.refresh();
            } else {
                setError(result.message || 'Error en el registro');
            }
        } catch (err) {
            setIsLoading(false);
            setError('Error al procesar el registro');
        }
    };

    const handlePrivacyClose = () => {
        setShowPrivacyModal(false);
        setPendingRegistration(null);
    };

    const switchMode = (toLogin: boolean) => {
        setIsLogin(toLogin);
        setError('');
        setShowPassword(false);
    };

    const inputClass = "block w-full pl-11 pr-4 py-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent focus:bg-white/10 transition-colors";
    const passwordOk = password.length >= 8;

    return (
        <main id="main-content" className="relative min-h-screen flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8 overflow-hidden" suppressHydrationWarning>
            <PosterBackdrop />

            <div className="relative w-full max-w-6xl grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                {/* Columna de marca (sólo pantallas grandes) */}
                <section className="hidden lg:block animate-rise" aria-label="Sobre Flojito Movies">
                    <BrandLogo size="lg" />
                    <h2 className="mt-8 text-5xl font-extrabold text-white leading-tight">
                        Tu próxima película favorita{' '}
                        <span className="bg-gradient-to-r from-fuchsia-400 to-blue-400 bg-clip-text text-transparent">te está esperando.</span>
                    </h2>
                    <p className="mt-5 text-lg text-gray-300 max-w-lg">
                        Explora miles de títulos, mira tráilers, descubre películas similares y arma tu propia lista. Todo en un solo lugar.
                    </p>
                    <ul className="mt-8 space-y-4">
                        {[
                            { icon: 'M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z', text: 'Catálogo con filtros por género, orden y calificación' },
                            { icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z', text: 'Guarda tus favoritas en tu Watchlist' },
                            { icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', text: 'Accesible y con tu privacidad protegida' }
                        ].map(item => (
                            <li key={item.text} className="flex items-center gap-4 text-gray-200">
                                <span className="w-10 h-10 flex-shrink-0 rounded-xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center" aria-hidden="true">
                                    <svg className="w-5 h-5 text-fuchsia-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                                </span>
                                {item.text}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Tarjeta del formulario */}
                <div className="w-full max-w-md mx-auto lg:mx-0 lg:justify-self-end animate-rise">
                    <div className="lg:hidden flex justify-center mb-8">
                        <Link href="/" aria-label="Flojito Movies, ir al inicio"><BrandLogo size="md" /></Link>
                    </div>

                    <div className="bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl shadow-black/50 p-6 sm:p-8">
                        <h1 className="text-3xl font-extrabold text-white">
                            {isLogin ? '¡Hola de nuevo!' : 'Crea tu cuenta'}
                        </h1>
                        <p className="mt-2 text-gray-300">
                            {isLogin ? 'Inicia sesión para seguir explorando el catálogo.' : 'Es gratis y sólo te toma un minuto.'}
                        </p>

                        {/* Selector Iniciar sesión / Crear cuenta */}
                        <div className="mt-6 grid grid-cols-2 p-1 bg-white/5 border border-white/10 rounded-xl" role="group" aria-label="Elegir entre iniciar sesión o crear cuenta">
                            {[{ login: true, label: 'Iniciar sesión' }, { login: false, label: 'Crear cuenta' }].map(opt => (
                                <button
                                    key={opt.label}
                                    type="button"
                                    onClick={() => switchMode(opt.login)}
                                    aria-pressed={isLogin === opt.login}
                                    className={`py-2.5 text-sm font-semibold rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 ${
                                        isLogin === opt.login
                                            ? 'bg-gradient-to-r from-fuchsia-600 to-blue-600 text-white shadow-lg'
                                            : 'text-gray-300 hover:text-white'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
                            {error && (
                                <div className="flex items-start gap-3 bg-red-500/15 border border-red-500/50 text-red-100 p-4 rounded-xl" role="alert">
                                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-300" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            {!isLogin && (
                                <div>
                                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-200 mb-1.5">Nombre completo</label>
                                    <div className="relative">
                                        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                        <input
                                            id="fullName"
                                            name="fullName"
                                            type="text"
                                            autoComplete="name"
                                            required
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className={inputClass}
                                            placeholder="Ej. Ana López"
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-1.5">Correo electrónico</label>
                                <div className="relative">
                                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={inputClass}
                                        placeholder="tucorreo@ejemplo.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-200 mb-1.5">Contraseña</label>
                                <div className="relative">
                                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className={`${inputClass} pr-12`}
                                        placeholder={isLogin ? 'Tu contraseña' : 'Mínimo 8 caracteres'}
                                        minLength={8}
                                        aria-describedby={!isLogin ? 'password-hint' : undefined}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(v => !v)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500"
                                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        aria-pressed={showPassword}
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        )}
                                    </button>
                                </div>
                                {!isLogin && (
                                    <p id="password-hint" className={`mt-2 text-sm flex items-center gap-1.5 ${passwordOk ? 'text-emerald-300' : 'text-gray-400'}`}>
                                        <span aria-hidden="true">{passwordOk ? '✓' : '•'}</span>
                                        {passwordOk ? 'La contraseña tiene al menos 8 caracteres' : 'Usa al menos 8 caracteres'}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 text-base font-semibold rounded-xl text-white bg-gradient-to-r from-fuchsia-600 via-purple-600 to-blue-600 bg-[length:200%_100%] bg-left hover:bg-right shadow-lg shadow-purple-900/40 transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Cargando...
                                    </>
                                ) : (
                                    <>
                                        {isLogin ? 'Iniciar sesión' : 'Continuar'}
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                    </>
                                )}
                            </button>
                        </form>

                        {!isLogin && (
                            <p className="mt-5 flex items-start gap-2 text-sm text-gray-300 bg-white/5 border border-white/10 rounded-xl p-3">
                                <svg className="w-5 h-5 flex-shrink-0 text-fuchsia-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                                <span>
                                    Al continuar te mostraremos el{' '}
                                    <Link href="/aviso-de-privacidad" target="_blank" className="text-fuchsia-300 hover:text-fuchsia-200 underline">
                                        Aviso de Privacidad
                                    </Link>
                                    {' '}para que lo leas y lo aceptes antes de crear tu cuenta.
                                </span>
                            </p>
                        )}

                        <p className="mt-6 text-center text-sm text-gray-300">
                            {isLogin ? '¿Todavía no tienes cuenta?' : '¿Ya tienes cuenta?'}
                            <button
                                type="button"
                                onClick={() => switchMode(!isLogin)}
                                className="ml-1.5 font-semibold text-fuchsia-300 hover:text-fuchsia-200 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 rounded"
                            >
                                {isLogin ? 'Créala gratis' : 'Inicia sesión'}
                            </button>
                        </p>
                    </div>

                    <div className="mt-6 text-center">
                        <Link href="/" className="text-sm text-gray-400 hover:text-gray-200">
                            ← Volver al inicio
                        </Link>
                    </div>
                </div>
            </div>

            {/* Modal de Aviso de Privacidad (solo para registro) */}
            <PrivacyNoticeModal
                isOpen={showPrivacyModal && !isLogin}
                notice={privacyNotice}
                onAccept={handlePrivacyAccept}
                onClose={handlePrivacyClose}
                declineLabel="No acepto"
            />
        </main>
    );
}

function LoadingFallback() {
    return (
        <main className="min-h-screen bg-gray-950 flex items-center justify-center" suppressHydrationWarning>
            <div className="text-center">
                <svg className="animate-spin mx-auto h-12 w-12 text-fuchsia-500" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="mt-4 text-gray-400">Cargando...</p>
            </div>
        </main>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <LoginForm />
        </Suspense>
    );
}