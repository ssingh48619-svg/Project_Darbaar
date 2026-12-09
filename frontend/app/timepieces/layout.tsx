import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

const PAGE_TITLE = "Rare Timepieces & Haute Horlogerie | DARBAAR";
const PAGE_DESCRIPTION =
  "Explore rare timepieces, high complications, calendar chronographs, and independent contemporary haute horlogerie independently reviewed by DARBAAR.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/timepieces",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/timepieces",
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

export default function TimepiecesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Rare Timepieces & Haute Horlogerie",
    description: PAGE_DESCRIPTION,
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
