import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

const PAGE_TITLE = "Antique & Heritage Collectibles | DARBAAR";
const PAGE_DESCRIPTION =
  "Explore antique & heritage collectibles: imperial court blades, royal enamelled jewels, kundan regalia, and palace toshakhana works curated by DARBAAR.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/collectibles",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/collectibles",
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

export default function CollectiblesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Antique & Heritage Collectibles",
    description: PAGE_DESCRIPTION,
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
