import type { Metadata, Viewport } from 'next';
import { Cairo, Figtree, Lilita_One } from 'next/font/google';
import './globals.css';

const figtree = Figtree({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--ff-figtree', display: 'swap' });
const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700', '800'], variable: '--ff-cairo', display: 'swap' });
const lilita = Lilita_One({ subsets: ['latin'], weight: '400', variable: '--ff-lilita', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.URL || 'https://ayawali.one'),
  title: 'ayawali.one',
  description: 'All my links in one place.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#000000' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${cairo.variable} ${lilita.variable}`}>
      <body>{children}</body>
    </html>
  );
}
