import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Flojito Movies - Catálogo Accesible",
  description: "Catálogo de películas accesible WCAG AA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {/* Skip link - WCAG 2.4.1 */}
        <a 
          href="#main-content" 
          className="skip-link"
        >
          Saltar al contenido principal
        </a>
        
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
