import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});
import { DarbaarProvider } from "@/features/context/DarbaarContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SpecimenModal } from "@/components/SpecimenModal";
import { InquiryModal } from "@/components/InquiryModal";
import { SearchModal } from "@/components/SearchModal";
import {
  SmoothScroll,
  ScrollProgress,
  FilmGrain,
  CustomCursor,
  Preloader,
  PageTransition,
  ArchivalScrollIndex,
} from "@/components/motion";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#263A31",
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "DARBAAR | Fine Art, Rare Timepieces & Collectibles",
    template: "%s | DARBAAR",
  },
  description:
    "Private advisory for rare vintage timepieces, Indian fine art, and historic collectibles—backed by verifiable provenance and independent reports.",
  applicationName: "DARBAAR",
  authors: [{ name: "DARBAAR Advisory" }],
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  creator: "DARBAAR",
  publisher: "DARBAAR",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "DARBAAR | Fine Art, Rare Timepieces & Collectibles",
    description:
      "Private advisory for rare vintage timepieces, Indian fine art, and historic collectibles—backed by verifiable provenance and independent reports.",
    url: BASE_URL,
    siteName: "DARBAAR",
    images: [
      {
        url: "/og-darbaar.png",
        width: 1200,
        height: 630,
        alt: "DARBAAR — Where Heritage Meets Rarity",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DARBAAR | Fine Art, Rare Timepieces & Collectibles",
    description:
      "Private advisory for rare vintage timepieces, Indian fine art, and historic collectibles—backed by verifiable provenance and independent reports.",
    images: ["/og-darbaar.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  category: "Luxury Assets & Fine Art Brokerage",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "LuxuryBrand",
    name: "DARBAAR",
    alternateName: ["House of Darbaar", "DARBAAR Luxury", "DARBAAR Sovereign Advisory"],
    url: BASE_URL,
    logo: `${BASE_URL}/favicon.svg`,
    description:
      "Global sovereign house specializing in rare vintage timepieces, classical and modern Indian fine art, Mughal antiquities, and private wealth asset advisory.",
    slogan: "Where Heritage Meets Rarity",
    foundingDate: "2024",
    founders: [{ "@type": "Person", name: "DARBAAR Curatorial Directorate" }],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mumbai",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    areaServed: ["IN", "GB", "CH", "AE", "US", "SG"],
    knowsAbout: [
      "Haute Horlogerie & Vintage Watches",
      "Patek Philippe & Rolex Archival Models",
      "Indian Miniature Paintings (Mewar, Kangra, Basohli)",
      "Modern Indian Masterpieces (M.F. Husain, S.H. Raza)",
      "Provenance Stewardship & Verification",
      "Museum-Grade Condition Scorecards",
      "Discreet Private Treaty Brokerage",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Curatorial Concierge & Advisory",
      email: "darbaar3001@gmail.com",
      availableLanguage: ["English", "Hindi"],
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DARBAAR",
    url: BASE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${BASE_URL}/marketplace?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang="en"
      className={`h-full antialiased ${cormorant.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Structured Data (JSON-LD) for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('darbaar_theme') === 'dark') {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-[#111111] font-sans selection:bg-[#263A31] selection:text-[#F7F5F0]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <DarbaarProvider>
          <Preloader />
          <SmoothScroll />
          <ScrollProgress />
          <FilmGrain />
          <CustomCursor />
          <ArchivalScrollIndex />
          <Header />
          <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
          <SpecimenModal />
          <InquiryModal />
          <SearchModal />
        </DarbaarProvider>
      </body>
    </html>
  );
}
