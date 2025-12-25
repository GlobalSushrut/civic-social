import './globals.css';
import 'leaflet/dist/leaflet.css';
import type { Metadata } from 'next';
import type { Viewport } from 'next';
import '../styles/design-system.css';
import '../styles/design-tokens.css';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import SyncWorkerInit from './SyncWorkerInit';

export const metadata: Metadata = {
  title: 'Movement of Trust',
  description: 'Community-owned civic platform for democratic accountability',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <SyncWorkerInit />
        <TopBar />
        <main className="min-h-screen pb-20 md:pb-0">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
