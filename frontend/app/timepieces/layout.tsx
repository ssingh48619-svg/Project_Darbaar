import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

export const metadata: Metadata = {
  title: "Rare Timepieces & Haute Horlogerie | DARBAAR",
  description:
    "Explore rare timepieces, high complications, calendar chronographs, and independent contemporary haute horlogerie verified by DARBAAR.",
  keywords: [
    "Rare Timepieces",
    "High Complications & Calendar Chronographs",
    "Independent Contemporary Haute Horlogerie",
    "Iconic Historical Design & Monobloc Architecture",
    "Patek Philippe perpetual calendar",
    "Rolex Daytona provenance",
    "Audemars Piguet Royal Oak",
    "F.P. Journe chronometer",
    "Vintage luxury watches",
    "Horological condition scorecards",
  ],
  alternates: {
    canonical: `${BASE_URL}/timepieces`,
  },
  openGraph: {
    title: "Rare Timepieces & Haute Horlogerie | DARBAAR",
    description:
      "Explore rare timepieces, high complications, calendar chronographs, and independent contemporary haute horlogerie verified by DARBAAR.",
    url: `${BASE_URL}/timepieces`,
    siteName: "DARBAAR Sovereign Luxury House",
    images: [
      {
        url: `${BASE_URL}/darbaar-crest.svg`,
        width: 1200,
        height: 630,
        alt: "Rare Timepieces - DARBAAR Haute Horlogerie",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rare Timepieces & Haute Horlogerie | DARBAAR",
    description:
      "Explore rare timepieces, high complications, calendar chronographs, and independent contemporary haute horlogerie verified by DARBAAR.",
    images: [`${BASE_URL}/darbaar-crest.svg`],
  },
};

export default function TimepiecesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Rare Timepieces & Haute Horlogerie",
    description:
      "Explore rare timepieces, high complications, calendar chronographs, and independent contemporary haute horlogerie verified by DARBAAR.",
    url: `${BASE_URL}/timepieces`,
    isPartOf: {
      "@type": "WebSite",
      name: "DARBAAR",
      url: BASE_URL,
    },
    about: [
      { "@type": "Thing", name: "Rare Timepieces" },
      { "@type": "Thing", name: "High Complications & Calendar Chronographs" },
      { "@type": "Thing", name: "Independent Contemporary Haute Horlogerie" },
      { "@type": "Thing", name: "Iconic Historical Design & Monobloc Architecture" },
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
          name: "Rare Timepieces",
          item: `${BASE_URL}/timepieces`,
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
