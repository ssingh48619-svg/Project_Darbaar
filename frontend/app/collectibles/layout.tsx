import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

export const metadata: Metadata = {
  title: "Antique & Heritage Collectibles | Royal Regalia | DARBAAR",
  description:
    "Explore antique & heritage collectibles: imperial court blades, royal enamelled jewels & kundan regalia, and palace toshakhana objects at DARBAAR.",
  keywords: [
    "Antique & Heritage Collectibles",
    "Imperial Court Blades",
    "Royal Enamelled Jewels & Kundan Regalia",
    "Palace Toshakhana Objects & Bronzes",
    "Crucible wootz Damascus steel",
    "Mughal Khanjar jade daggers",
    "Royal turban Sarpech regalia",
    "Indian princely antiques",
    "Toshakhana treasury bronzes",
    "Museum quality antiquities",
  ],
  alternates: {
    canonical: `${BASE_URL}/collectibles`,
  },
  openGraph: {
    title: "Antique & Heritage Collectibles | Royal Regalia | DARBAAR",
    description:
      "Explore antique & heritage collectibles: imperial court blades, royal enamelled jewels & kundan regalia, and palace toshakhana objects at DARBAAR.",
    url: `${BASE_URL}/collectibles`,
    siteName: "DARBAAR Sovereign Luxury House",
    images: [
      {
        url: `${BASE_URL}/darbaar-crest.svg`,
        width: 1200,
        height: 630,
        alt: "Antique & Heritage Collectibles - DARBAAR Royal Regalia",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Antique & Heritage Collectibles | Royal Regalia | DARBAAR",
    description:
      "Explore antique & heritage collectibles: imperial court blades, royal enamelled jewels & kundan regalia, and palace toshakhana objects at DARBAAR.",
    images: [`${BASE_URL}/darbaar-crest.svg`],
  },
};

export default function CollectiblesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Antique & Heritage Collectibles",
    description:
      "Explore antique & heritage collectibles: imperial court blades, royal enamelled jewels & kundan regalia, and palace toshakhana objects at DARBAAR.",
    url: `${BASE_URL}/collectibles`,
    isPartOf: {
      "@type": "WebSite",
      name: "DARBAAR",
      url: BASE_URL,
    },
    about: [
      { "@type": "Thing", name: "Antique & Heritage Collectibles" },
      { "@type": "Thing", name: "Imperial Court Blades" },
      { "@type": "Thing", name: "Royal Enamelled Jewels & Kundan Regalia" },
      { "@type": "Thing", name: "Palace Toshakhana Objects & Bronzes" },
    ],
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Antique & Heritage Collectibles",
          item: `${BASE_URL}/collectibles`,
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      {children}
    </>
  );
}
