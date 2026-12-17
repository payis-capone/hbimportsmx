import type { Metadata } from 'next';
import HomePage from '../HomePage';
import { catalogJsonLd, pageOg } from '../seo';

export const metadata: Metadata = {
  title: 'HB Imports MX | Wholesale wines for distributors, restaurants and hotels in Mexico',
  description:
    'Wholesale wines from Spain, Argentina, the USA and Mexico for distributors, restaurants, hotels and stores. Over 60 imported labels with tech sheets, delivered through our nationwide network.',
  openGraph: pageOg('/en', 'en_US'),
  alternates: {
    canonical: '/en',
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
      <HomePage initialLang="en" />
    </>
  );
}
