import type { Metadata } from "next";
import { Noto_Serif, Manrope, Mulish } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import AgeGate from "./AgeGate";
import "./globals.css";

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "700"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hbimports.mx"),
  title: "HB Imports MX | Importador de Vinos en México - España, Argentina, USA",
  description: "HB Imports MX: importador y distribuidor oficial de vinos premium en México. Bodegas de Rioja, Ribera del Duero, Mendoza, California y más. Red nacional de distribuidores.",
  openGraph: {
    type: "website",
    siteName: "HB Imports MX",
    locale: "es_MX",
    url: "https://hbimports.mx",
    images: [
      {
        url: "https://hbimports.mx/og-white.jpg",
        width: 1200,
        height: 630,
        alt: "HB Imports México",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://hbimports.mx/og-white.jpg"],
  },
  icons: {
    icon: [
      { url: "/hb_icon_192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/hb_icon_512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/hb_icon_180x180.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    title: "HB Imports",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      translate="no"
      className={`light ${notoSerif.variable} ${manrope.variable} ${mulish.variable} antialiased`}
    >
      <head>
        <meta name="google" content="notranslate" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "HB Imports MX",
              "alternateName": "HB Imports",
              "url": "https://hbimports.mx",
              "logo": "https://hbimports.mx/logo.png",
              "description": "Importador y distribuidor de vinos premium en México",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "MX"
              },
              "email": "raulrivas@hbimports.mx",
              "sameAs": [
                "https://www.instagram.com/hbimportsmx"
              ]
            })
          }}
        />
      </head>
      <body className="font-body bg-background text-on-surface selection:bg-primary/20 selection:text-primary min-h-screen flex flex-col">
        {/* Overlay de verificación de edad en cliente: el HTML completo se sigue
            sirviendo debajo en todas las rutas, sin afectar la indexación */}
        <AgeGate />
        {children}
      </body>
      {/* GA4 solo en builds de producción (los eventos como ficha_download salen de app/analytics.ts) */}
      {process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_GA_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      )}
    </html>
  );
}
