import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist',
  display: 'swap',
});

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAFAF9' },
    { media: '(prefers-color-scheme: dark)', color: '#09090B' },
  ],
};

export const metadata: Metadata = {
  title: '365 Challenge — Investment Tracker',
  description:
    'A calm, tactile, offline-first 365-day savings and investment tracker where Day N costs N currency units toward a total goal of 66,795.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: '365 Challenge',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32 16x16', type: 'image/x-icon' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: '365 Challenge — Investment Tracker',
    description:
      'A calm, tactile, offline-first 365-day savings and investment tracker where Day N costs N currency units toward a total goal of 66,795.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '365 Challenge — Investment Tracker',
    description:
      'A calm, tactile, offline-first 365-day savings and investment tracker where Day N costs N currency units toward a total goal of 66,795.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
