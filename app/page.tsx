import type { Metadata } from 'next';
import HomePage from './HomePage';
import { catalogJsonLd, pageOg } from './seo';

export const metadata: Metadata = {
  title: 'HB Imports MX | Vinos al mayoreo para distribuidores, restaurantes y hoteles en México',
  description:
    'Vinos de España, Argentina, EUA y México al mayoreo para distribuidores, restaurantes, hoteles y tiendas. Más de 60 etiquetas importadas con fichas técnicas y entrega a través de nuestra red nacional.',
  openGraph: pageOg('/'),
  alternates: {
    canonical: '/',
    languages: {
      'es-MX': '/',
      en: '/en',
      'x-default': '/',
    },
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd()) }}
      />
      <HomePage />
    </>
  );
}
