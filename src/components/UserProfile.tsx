// Archivo: src/components/UserProfile.tsx
"use client";

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ConsentLog } from '@/interfaces/auth.interface';

interface UserProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
    const { 
        user, 
        token, 
        logout, 
        updateSession
    } = useAuth();
    
    const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'consents'>('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Profile form
    const [profileForm, setProfileForm] = useState({
        fullName: user?.fullName || '',
        email: user?.email || ''
    });
    
    // Password form
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    
    // Consent history
    const [consentHistory, setConsentHistory] = useState<ConsentLog[]>([]);
    const [consentsLoading, setConsentsLoading] = useState(false);
    const [consentsError, setConsentsError] = useState('');

    // Confirmación de borrado de cuenta
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteError, setDeleteError] = useState('');

    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);

    // Manejar foco y accesibilidad
    useEffect(() => {
        if (isOpen) {
            previousActiveElement.current = document.activeElement as HTMLElement;
            document.body.style.overflow = 'hidden';
            
            setTimeout(() => {
                modalRef.current?.focus();
            }, 50);
            
            // Rellenar el formulario con los datos actuales del usuario
            setProfileForm({ fullName: user?.fullName || '', email: user?.email || '' });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });

            // Cargar historial de consentimientos
            fetchConsentHistory();
        } else {
            document.body.style.overflow = '';
            previousActiveElement.current?.focus();
            setError('');
            setSuccess('');
            setActiveTab('profile');
            setShowDeleteConfirm(false);
            setDeletePassword('');
            setDeleteError('');
        }
        
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    // Cerrar con Escape
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    const changeTab = (tab: 'profile' | 'password' | 'consents') => {
        setActiveTab(tab);
        setError('');
        setSuccess('');
    };

    const fetchConsentHistory = async () => {
        if (!token) return;
        setConsentsLoading(true);
        setConsentsError('');
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/privacy/consents`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });
            
            const data = await response.json().catch(() => null);
            if (response.ok && data?.success && Array.isArray(data.data)) {
                setConsentHistory(data.data);
            } else {
                setConsentsError(data?.message || 'No se pudo cargar el historial');
            }
        } catch (err) {
            console.error('Error cargando historial:', err);
            setConsentsError('Error de conexión al cargar el historial');
        } finally {
            setConsentsLoading(false);
        }
    };

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);
        
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(profileForm)
            });
            
            const data = await response.json();
            
            if (data.success) {
                setSuccess('Perfil actualizado correctamente');
                if (data.data?.user) {
                    updateSession(data.data.user, data.data.token || undefined);
                }
            } else {
                setError(data.message || 'Error al actualizar perfil');
            }
        } catch (err) {
            setError('Error de conexión');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }
        
        if (passwordForm.newPassword.length < 8) {
            setError('La nueva contraseña debe tener al menos 8 caracteres');
            return;
        }
        
        setIsLoading(true);
        
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/auth/password`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                setSuccess('Contraseña actualizada correctamente');
                setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                setError(data.message || 'Error al cambiar contraseña');
            }
        } catch (err) {
            setError('Error de conexión');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        setDeleteError('');

        if (!deletePassword) {
            setDeleteError('Escribe tu contraseña para confirmar');
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_GATEWAY_URL}/auth/account`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ password: deletePassword })
            });

            const data = await response.json();

            if (data.success) {
                localStorage.removeItem('flojito_watchlist');
                onClose();
                await logout();
            } else {
                setDeleteError(data.message || 'Error al eliminar cuenta');
            }
        } catch (err) {
            setDeleteError('Error de conexión');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    const formatDate = (dateStr: string) => {
        try {
            return new Date(dateStr).toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
        >
            <div
                className="fixed inset-0 bg-black/75 transition-opacity"
                aria-hidden="true"
                onClick={onClose}
            />
            
            <div className="flex min-h-full items-center justify-center p-4">
                <div
                    ref={modalRef}
                    tabIndex={-1}
                    className="relative w-full max-w-2xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden focus:outline-none max-h-[90vh] flex flex-col"
                >
                    {/* Header */}
                    <header className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-800/50 sticky top-0 z-10">
                        <h2 id="profile-modal-title" className="text-xl font-bold text-white">
                            Mi Perfil
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                            aria-label="Cerrar perfil"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </header>
                    
                    {/* Tabs */}
                    <nav className="border-b border-gray-700 bg-gray-800/50 sticky top-0 z-10" aria-label="Secciones de perfil">
                        <div className="flex overflow-x-auto px-4" role="tablist">
                            {[
                                { id: 'profile', label: 'Perfil', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
                                { id: 'password', label: 'Contraseña', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg> },
                                { id: 'consents', label: 'Consentimientos', icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    role="tab"
                                    aria-selected={activeTab === tab.id}
                                    aria-controls={`${tab.id}-panel`}
                                    id={`${tab.id}-tab`}
                                    onClick={() => changeTab(tab.id as 'profile' | 'password' | 'consents')}
                                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-xl transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                                        activeTab === tab.id
                                            ? 'text-blue-400 bg-gray-900 border-b-2 border-blue-500'
                                            : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
                                    }`}
                                >
                                    {tab.icon}
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </nav>
                    
                    {/* Tab Panels */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6" role="tabpanel">
                        {activeTab === 'profile' && (
                            <form onSubmit={handleProfileSubmit} className="space-y-6" noValidate>
                                <div>
                                    <label htmlFor="profile-fullname" className="block text-sm font-medium text-gray-300 mb-1">
                                        Nombre completo
                                    </label>
                                    <input
                                        id="profile-fullname"
                                        type="text"
                                        value={profileForm.fullName}
                                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="name"
                                    />
                                </div>
                                
                                <div>
                                    <label htmlFor="profile-email" className="block text-sm font-medium text-gray-300 mb-1">
                                        Correo electrónico
                                    </label>
                                    <input
                                        id="profile-email"
                                        type="email"
                                        value={profileForm.email}
                                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="email"
                                    />
                                </div>
                                
                                {error && (
                                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg" role="alert">
                                        {error}
                                    </div>
                                )}
                                
                                {success && (
                                    <div className="bg-green-900/50 border border-green-500 text-green-200 p-4 rounded-lg" role="status">
                                        {success}
                                    </div>
                                )}
                                
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isLoading ? 'Guardando...' : 'Guardar cambios'}
                                </button>
                            </form>
                        )}
                        
                        {activeTab === 'password' && (
                            <form onSubmit={handlePasswordSubmit} className="space-y-6" noValidate>
                                <div>
                                    <label htmlFor="current-password" className="block text-sm font-medium text-gray-300 mb-1">
                                        Contraseña actual
                                    </label>
                                    <input
                                        id="current-password"
                                        type="password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="current-password"
                                    />
                                </div>
                                
                                <div>
                                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-300 mb-1">
                                        Nueva contraseña (mín. 8 caracteres)
                                    </label>
                                    <input
                                        id="new-password"
                                        type="password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="new-password"
                                        minLength={8}
                                    />
                                </div>
                                
                                <div>
                                    <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300 mb-1">
                                        Confirmar nueva contraseña
                                    </label>
                                    <input
                                        id="confirm-password"
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="new-password"
                                    />
                                </div>
                                
                                {error && (
                                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg" role="alert">
                                        {error}
                                    </div>
                                )}
                                
                                {success && (
                                    <div className="bg-green-900/50 border border-green-500 text-green-200 p-4 rounded-lg" role="status">
                                        {success}
                                    </div>
                                )}
                                
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isLoading ? 'Actualizando...' : 'Cambiar contraseña'}
                                </button>
                            </form>
                        )}
                        
                        {activeTab === 'consents' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-white">Historial de Consentimientos</h3>
                                    <span className="text-sm text-gray-400">{consentHistory.length} registros</span>
                                </div>
                                
                                {consentsLoading ? (
                                    <p className="text-center py-12 text-gray-400">Cargando historial...</p>
                                ) : consentsError ? (
                                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg" role="alert">
                                        {consentsError}
                                        <button onClick={fetchConsentHistory} className="ml-3 underline">Reintentar</button>
                                    </div>
                                ) : consentHistory.length === 0 ? (
                                    <div className="text-center py-12 text-gray-400">
                                        <svg className="mx-auto w-12 h-12 text-gray-600 mb-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                        <p>No hay registros de consentimiento.</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full" role="table">
                                            <thead>
                                                <tr className="border-b border-gray-700">
                                                    <th className="text-left p-3 font-semibold text-gray-300">Versión</th>
                                                    <th className="text-left p-3 font-semibold text-gray-300">Fecha</th>
                                                    <th className="text-left p-3 font-semibold text-gray-300">Estado</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {consentHistory.map((consent: ConsentLog) => (
                                                    <tr key={consent.consentId} className="border-b border-gray-800 hover:bg-gray-800/50">
                                                        <td className="p-3">
                                                            <span className="badge badge-primary">{consent.versionCode}</span>
                                                        </td>
                                                        <td className="p-3 text-gray-300">{formatDate(consent.acceptedAt)}</td>
                                                        <td className="p-3">
                                                            {consent.accepted ? (
                                                                <span className="badge badge-success">Aceptado</span>
                                                            ) : (
                                                                <span className="badge badge-warning">Pendiente</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    
                    {/* Footer - Zona de peligro */}
                    <footer className="p-6 border-t border-gray-700 bg-gray-800/50">
                        <div className="border-t border-gray-700 pt-6">
                            <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                Zona de Peligro
                            </h3>
                            <p className="text-gray-400 mb-4">
                                Eliminar tu cuenta borra tus datos personales (nombre, correo y contraseña) y tu watchlist, y ya no podrás iniciar sesión. El registro de que aceptaste el aviso de privacidad se conserva de forma anónima por motivos legales. Esta acción no se puede deshacer.
                            </p>
                            {!showDeleteConfirm ? (
                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="w-full px-6 py-3 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
                                >
                                    Eliminar mi cuenta permanentemente
                                </button>
                            ) : (
                                <form onSubmit={handleDeleteAccount} className="space-y-3" noValidate>
                                    <label htmlFor="delete-password" className="block text-sm font-medium text-gray-300">
                                        Escribe tu contraseña para confirmar
                                    </label>
                                    <input
                                        id="delete-password"
                                        type="password"
                                        value={deletePassword}
                                        onChange={(e) => setDeletePassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                        autoComplete="current-password"
                                        autoFocus
                                    />
                                    {deleteError && (
                                        <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded-lg" role="alert">
                                            {deleteError}
                                        </div>
                                    )}
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => { setShowDeleteConfirm(false); setDeletePassword(''); setDeleteError(''); }}
                                            className="flex-1 px-6 py-3 text-gray-300 bg-gray-800 border border-gray-600 rounded-xl hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="flex-1 px-6 py-3 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isLoading ? 'Eliminando...' : 'Sí, eliminar mi cuenta'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}
