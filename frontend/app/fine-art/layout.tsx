import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

const PAGE_TITLE = "Fine Art & Miniatures | DARBAAR";
const PAGE_DESCRIPTION =
  "Discover curated fine art & miniatures, Mughal miniature paintings, Rajasthani miniature paintings, and traditional Indian art curated by DARBAAR.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/fine-art",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/fine-art",
    siteName: "DARBAAR",
    images: [
      {
        url: "/og-darbaar.png",
        width: 1200,
        height: 630,
        alt: PAGE_TITLE,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-darbaar.png"],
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
    description: PAGE_DESCRIPTION,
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
