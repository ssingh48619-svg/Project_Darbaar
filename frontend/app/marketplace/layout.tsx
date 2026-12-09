import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Curated Catalogue & Private Holdings | DARBAAR",
  description:
    "Explore authenticated fine art, rare mechanical timepieces, and heritage collectibles with live multi-currency valuations and condition scorecards.",
  alternates: { canonical: "/marketplace" },
  openGraph: {
    title: "Curated Catalogue & Private Holdings | DARBAAR",
    description:
      "Explore authenticated fine art, rare mechanical timepieces, and heritage collectibles with live multi-currency valuations and condition scorecards.",
    images: [{ url: "/og-darbaar.png", width: 1200, height: 630, alt: "DARBAAR Curated Catalogue" }],
  },
};

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
