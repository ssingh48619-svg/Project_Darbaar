import type { Metadata } from "next";

const PAGE_TITLE = "Curated Catalogue & Registry | RAVO";
const PAGE_DESCRIPTION =
  "Explore catalogued fine art, vintage timepieces, and heritage collectibles prepared with transparent condition notes and verification status at RAVO.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/marketplace" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/marketplace",
    siteName: "RAVO",
    images: [{ url: "/og-ravo.png", width: 1200, height: 630, alt: PAGE_TITLE }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-ravo.png"],
  },
};

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
