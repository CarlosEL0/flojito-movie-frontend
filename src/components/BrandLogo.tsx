// Archivo: src/components/BrandLogo.tsx
// Logo de Flojito Movies: claqueta en un cuadro con degradado + nombre.

interface BrandLogoProps {
    size?: 'sm' | 'md' | 'lg';
    /** Mostrar sólo el icono (sin texto) */
    iconOnly?: boolean;
    className?: string;
}

const SIZES = {
    sm: { box: 'w-9 h-9 rounded-xl', icon: 'w-5 h-5', text: 'text-xl' },
    md: { box: 'w-11 h-11 rounded-2xl', icon: 'w-6 h-6', text: 'text-2xl' },
    lg: { box: 'w-16 h-16 rounded-2xl', icon: 'w-9 h-9', text: 'text-4xl md:text-5xl' }
};

export function BrandLogo({ size = 'md', iconOnly = false, className = '' }: BrandLogoProps) {
    const s = SIZES[size];
    return (
        <span className={`inline-flex items-center gap-3 ${className}`}>
            <span
                className={`${s.box} flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-fuchsia-500 via-purple-600 to-blue-600 shadow-lg shadow-purple-900/40 ring-1 ring-white/20`}
                aria-hidden="true"
            >
                {/* Claqueta */}
                <svg className={`${s.icon} text-white`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 11v8a2 2 0 002 2h12a2 2 0 002-2v-8H4z" />
                    <path d="M4 11l-.88-3.24a2 2 0 011.4-2.45l11.6-3.14a2 2 0 012.45 1.4L19.5 6.8 4 11z" />
                    <path d="M6.6 4.8l3.1 3.9M11.4 3.5l3.1 3.9" />
                </svg>
            </span>
            {!iconOnly && (
                <span className={`${s.text} font-extrabold tracking-tight text-white leading-none`}>
                    Flojito{' '}
                    <span className="bg-gradient-to-r from-fuchsia-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                        Movies
                    </span>
                </span>
            )}
        </span>
    );
}
