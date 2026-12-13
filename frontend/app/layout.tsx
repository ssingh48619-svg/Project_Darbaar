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
    default: "RAVO | Private Advisory for Fine Art, Timepieces & Collectibles",
    template: "%s | RAVO",
  },
  description:
    "Private acquisition advisory, consignment coordination, and documented provenance review for rare fine art, vintage timepieces, and heritage collectibles.",
  applicationName: "RAVO",
  authors: [{ name: "RAVO Advisory" }],
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  creator: "RAVO",
  publisher: "RAVO",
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
    title: "RAVO | Private Advisory for Fine Art, Timepieces & Collectibles",
    description:
      "Private acquisition advisory, consignment coordination, and documented provenance review for rare fine art, vintage timepieces, and heritage collectibles.",
    url: BASE_URL,
    siteName: "RAVO",
    images: [
      {
        url: "/og-ravo.png",
        width: 1200,
        height: 630,
        alt: "RAVO — Where Heritage Meets Rarity",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RAVO | Private Advisory for Fine Art, Timepieces & Collectibles",
    description:
      "Private acquisition advisory, consignment coordination, and documented provenance review for rare fine art, vintage timepieces, and heritage collectibles.",
    images: ["/og-ravo.png"],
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
    "@type": "Organization",
    name: "RAVO",
    alternateName: ["House of Ravo", "RAVO Private Advisory"],
    url: BASE_URL,
    logo: `${BASE_URL}/favicon.svg`,
    description:
      "Private luxury asset advisory and consignment coordination platform for rare timepieces, classical and modern Indian fine art, and heritage collectibles.",
    slogan: "Where Heritage Meets Rarity",
    knowsAbout: [
      "Private Acquisition Advisory",
      "Rare Mechanical Timepieces",
      "Indian Miniature Paintings & Modern Art",
      "Heritage Collectibles",
      "Provenance Documentation Review",
      "Independent Expert Coordination",
      "Private Treaty Consignment Coordination",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Private Advisory & Client Support",
      email: "darbaar3001@gmail.com",
      availableLanguage: ["English", "Hindi"],
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "RAVO",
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
                if (localStorage.getItem('ravo_theme') === 'dark' || localStorage.getItem('darbaar_theme') === 'dark') {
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
