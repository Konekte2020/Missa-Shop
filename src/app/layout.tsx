import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from 'sonner';
import ExitIntentPopup from '@/components/conversion/ExitIntentPopup';
import { LiveConversionPulse } from '@/components/conversion/UrgencyMetrics';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MISSA SHOP | Mode & Tendances Premium',
  description: 'Boutique en ligne multi-catégories : Mode, Lingerie, Chaussures et plus. Livraison internationale vers Haïti, RD, Canada, USA et Mexique.',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://missashop.com',
    siteName: 'MISSA SHOP',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'MISSA SHOP Premium Fashion',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <CartProvider>
          <Navbar />
          <main className="min-h-screen pt-20">
            {children}
          </main>
          <Footer />
          <ExitIntentPopup />
          <LiveConversionPulse />
          <Toaster position="top-center" />
        </CartProvider>
      </body>
    </html>
  );
}
