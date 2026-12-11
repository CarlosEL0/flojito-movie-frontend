// Archivo: src/interfaces/auth.interface.ts
export interface User {
    userId: number;
    email: string;
    fullName: string | null;
    role: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;
}

export interface AuthResponse {
    success: boolean;
    data?: {
        user: User;
        token: string;
    };
    message?: string;
}

export interface PrivacyNotice {
    noticeId: number;
    versionCode: string;
    title: string;
    summaryText: string;
    contentText: string;
    lsmVideoUrl: string | null;
    effectiveDate: string;
    isActive: boolean;
}

export interface ConsentLog {
    consentId: number;
    userId: number;
    noticeId: number;
    versionCode: string;
    accepted: boolean;
    acceptedAt: string;
}

export interface PrivacyStatus {
    hasAccepted: boolean;
    notice: PrivacyNotice | null;
    consentLog: ConsentLog | null;
}