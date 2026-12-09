import type { Metadata } from "next";

const PAGE_TITLE = "Curated Catalogue & Registry | DARBAAR";
const PAGE_DESCRIPTION =
  "Browse authenticated fine art, rare mechanical timepieces, and heritage collectibles prepared with condition reports and provenance dossiers at DARBAAR.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/marketplace" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/marketplace",
    siteName: "DARBAAR",
    images: [{ url: "/og-darbaar.png", width: 1200, height: 630, alt: PAGE_TITLE }],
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

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
