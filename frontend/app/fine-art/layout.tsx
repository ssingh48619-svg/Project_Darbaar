import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

export const metadata: Metadata = {
  title: "Fine Art & Miniatures | Traditional Indian Art | DARBAAR",
  description:
    "Discover curated fine art & miniatures, Mughal miniature paintings, Rajasthani miniature paintings, and traditional Indian art at DARBAAR.",
  keywords: [
    "Fine Art & Miniatures",
    "Mughal Miniature Paintings",
    "Indian Miniature Paintings",
    "Rajasthani Miniature Paintings",
    "Traditional Indian Paintings",
    "Traditional Indian Art",
    "Mewar court paintings",
    "Kangra Pahari school",
    "M.F. Husain original paintings",
    "Catalogue raisonné verified art",
  ],
  alternates: {
    canonical: `${BASE_URL}/fine-art`,
  },
  openGraph: {
    title: "Fine Art & Miniatures | Traditional Indian Art | DARBAAR",
    description:
      "Discover curated fine art & miniatures, Mughal miniature paintings, Rajasthani miniature paintings, and traditional Indian art at DARBAAR.",
    url: `${BASE_URL}/fine-art`,
    siteName: "DARBAAR Sovereign Luxury House",
    images: [
      {
        url: `${BASE_URL}/darbaar-crest.svg`,
        width: 1200,
        height: 630,
        alt: "Fine Art & Miniatures - Traditional Indian Art | DARBAAR",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fine Art & Miniatures | Traditional Indian Art | DARBAAR",
    description:
      "Discover curated fine art & miniatures, Mughal miniature paintings, Rajasthani miniature paintings, and traditional Indian art at DARBAAR.",
    images: [`${BASE_URL}/darbaar-crest.svg`],
  },
};

export default function FineArtLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Fine Art & Miniatures",
    description:
      "Discover curated fine art & miniatures, Mughal miniature paintings, Rajasthani miniature paintings, and traditional Indian art at DARBAAR.",
    url: `${BASE_URL}/fine-art`,
    isPartOf: {
      "@type": "WebSite",
      name: "DARBAAR",
      url: BASE_URL,
    },
    about: [
      { "@type": "Thing", name: "Fine Art & Miniatures" },
      { "@type": "Thing", name: "Mughal Miniature Paintings" },
      { "@type": "Thing", name: "Indian Miniature Paintings" },
      { "@type": "Thing", name: "Rajasthani Miniature Paintings" },
      { "@type": "Thing", name: "Traditional Indian Paintings" },
      { "@type": "Thing", name: "Traditional Indian Art" },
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
          name: "Fine Art & Miniatures",
          item: `${BASE_URL}/fine-art`,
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
