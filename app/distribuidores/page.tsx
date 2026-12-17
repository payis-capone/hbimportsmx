import type { Metadata } from 'next';
import HomePage from '../HomePage';
import { pageOg } from '../seo';

export const metadata: Metadata = {
  title: 'Dónde comprar vinos HB Imports | Distribuidores en México',
  description:
    'Conoce la red oficial de distribuidores de HB Imports MX en todo México y únete como aliado comercial para distribuir nuestro portafolio de vinos premium.',
  openGraph: pageOg('/distribuidores'),
  alternates: { canonical: '/distribuidores' },
};

export default function Page() {
  return <HomePage section="distribuidores" />;
}
