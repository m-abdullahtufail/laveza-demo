import type { Metadata } from 'next';
import { Instrument_Serif, Inter, UnifrakturMaguntia } from 'next/font/google';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-instrument-serif',
  display: 'swap',
});

const unifraktur = UnifrakturMaguntia({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-unifraktur',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LAVEZA SPORTS — Crafted for the Ride',
  description: 'Premium technical motorcycle gear, crafted for the ride.',
  metadataBase: new URL('https://lavezasports.com'),
  alternates: { canonical: '/' },
  openGraph: {
    title: 'LAVEZA SPORTS — Crafted for the Ride',
    description: 'Premium technical motorcycle gear.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${unifraktur.variable}`}
    >
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
