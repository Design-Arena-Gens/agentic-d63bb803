import './globals.css';
import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import type { ReactNode } from 'react';

const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-archivo'
});

export const metadata: Metadata = {
  title: 'Chocolate UGC Video Studio',
  description:
    'Craft a rich chocolate-centric UGC video with customizable overlays, motion, and soundscape cues.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={archivo.variable}>{children}</body>
    </html>
  );
}
