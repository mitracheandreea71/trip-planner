import type { Metadata } from 'next';
import './globals.css';
import './product.css';
import './trip.css';
import './home.css';
import './design-system.css';

export const metadata: Metadata = {
  title: 'Trip Planner — Călătorii cu sens',
  description: 'Descoperă destinații europene, găsește inspirație și planifică-ți următoarea călătorie într-un singur loc.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ro"><body>{children}</body></html>;
}
