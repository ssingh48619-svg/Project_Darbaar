import type { Metadata } from "next";

const PAGE_TITLE = "Private Treaty Sales | DARBAAR";
const PAGE_DESCRIPTION =
  "Confidential private treaty acquisitions and off-market placements for rare fine art, horology, and collectibles conducted outside public auctions.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/private-sales" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/private-sales",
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

export default function PrivateSalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
