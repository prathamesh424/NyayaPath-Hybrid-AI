import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/authContext';
import { ThemeProvider } from '@/lib/themeContext';
import { LanguageProvider } from '@/lib/languageContext';

export const metadata: Metadata = {
  title: 'NyayaPath (न्यायपथ) • Multilingual Voice-First Legal Action Planner',
  description:
    'Explain your legal problem naturally in 12 Indian regional languages with Gnani AI. NyayaPath analyzes your situation, extracts your statutory rights, builds an action roadmap, and prepares you for lawyer meetings.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen">
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>{children}</AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
