// Archivo: src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthResponse, PrivacyStatus, PrivacyNotice } from '@/interfaces/auth.interface';

interface AuthContextType {
    user: User | null;
    token: string | null;
    privacyStatus: PrivacyStatus | null;
    privacyNotice: PrivacyNotice | null; // Aviso público para login/registro
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<AuthResponse>;
    register: (email: string, password: string, fullName: string, privacyNoticeId: number) => Promise<AuthResponse>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    fetchPrivacyStatus: (tokenOverride?: string) => Promise<void>;
    fetchActiveNotice: () => Promise<void>;
    acceptPrivacyNotice: (noticeId: number) => Promise<void>;
    updateSession: (user: User, token?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:4000/api';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [privacyStatus, setPrivacyStatus] = useState<PrivacyStatus | null>(null);
    const [privacyNotice, setPrivacyNotice] = useState<PrivacyNotice | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Verificar autenticación al cargar
    useEffect(() => {
        checkAuth();
        fetchActiveNotice(); // Cargar aviso público siempre
    }, []);

    const checkAuth = async () => {
        try {
            const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
            if (!storedToken) {
                setIsLoading(false);
                return;
            }

            const response = await fetch(`${API_URL}/auth/profile`, {
                headers: {
                    'Authorization': `Bearer ${storedToken}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data?.user) {
                    setUser(data.data.user);
                    setToken(storedToken);
                    await fetchPrivacyStatus(storedToken);
                } else {
                    localStorage.removeItem('auth_token');
                }
            } else {
                localStorage.removeItem('auth_token');
            }
        } catch (error) {
            console.error('Error checking auth:', error);
            localStorage.removeItem('auth_token');
        } finally {
            setIsLoading(false);
        }
    };

    // Obtener aviso de privacidad activo (público, sin auth)
    const fetchActiveNotice = async () => {
        try {
            const response = await fetch(`${API_URL}/privacy/notice/active`, {
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data) {
                    setPrivacyNotice(data.data);
                }
            }
        } catch (error) {
            console.error('Error fetching active notice:', error);
        }
    };

    const login = async (email: string, password: string): Promise<AuthResponse> => {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success && data.data) {
                setUser(data.data.user);
                setToken(data.data.token);
                localStorage.setItem('auth_token', data.data.token);
                // El estado `token` todavía no se actualiza aquí: pasar el token nuevo
                await fetchPrivacyStatus(data.data.token);
            }

            return data;
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Error de conexión' };
        }
    };

    // El consentimiento se envía junto con el registro: el backend crea la cuenta
    // y guarda la aceptación del aviso en la misma transacción.
    const register = async (email: string, password: string, fullName: string, privacyNoticeId: number): Promise<AuthResponse> => {
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password, fullName, privacyNoticeId, privacyAccepted: true })
            });

            const data = await response.json();

            if (data.success && data.data) {
                setUser(data.data.user);
                setToken(data.data.token);
                localStorage.setItem('auth_token', data.data.token);
                // El estado `token` todavía no se actualiza aquí: pasar el token nuevo
                await fetchPrivacyStatus(data.data.token);
            }

            return data;
        } catch (error) {
            console.error('Register error:', error);
            return { success: false, message: 'Error de conexión' };
        }
    };

    const logout = async () => {
        try {
            await fetch(`${API_URL}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            setToken(null);
            setPrivacyStatus(null);
            localStorage.removeItem('auth_token');
        }
    };

    const fetchPrivacyStatus = async (tokenOverride?: string) => {
        const authToken = tokenOverride || token;
        if (!authToken) return;
        try {
            const response = await fetch(`${API_URL}/privacy/status`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    setPrivacyStatus(data.data);
                }
            }
        } catch (error) {
            console.error('Error fetching privacy status:', error);
        }
    };

    const acceptPrivacyNotice = async (noticeId: number) => {
        if (!token) return;
        try {
            const response = await fetch(`${API_URL}/privacy/accept`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ noticeId, accepted: true })
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    await fetchPrivacyStatus();
                }
            }
        } catch (error) {
            console.error('Error accepting privacy notice:', error);
        }
    };

    // Actualiza el usuario (y el token, si el backend emitió uno nuevo) sin recargar
    const updateSession = (updatedUser: User, newToken?: string) => {
        setUser(updatedUser);
        if (newToken) {
            setToken(newToken);
            localStorage.setItem('auth_token', newToken);
        }
    };

    const value: AuthContextType = {
        user,
        token,
        privacyStatus,
        privacyNotice,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        checkAuth,
        fetchPrivacyStatus,
        fetchActiveNotice,
        acceptPrivacyNotice,
        updateSession
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
}