import type { Metadata } from 'next';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';

export const metadata: Metadata = { title: 'LAVEZA SPORTS — Crafted for the Ride', description: 'Premium technical motorcycle gear, crafted for the ride.', metadataBase: new URL('https://lavezasports.com'), alternates: { canonical: '/' }, openGraph: { title: 'LAVEZA SPORTS — Crafted for the Ride', description: 'Premium technical motorcycle gear.' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><SmoothScroll />{children}</body></html>; }
