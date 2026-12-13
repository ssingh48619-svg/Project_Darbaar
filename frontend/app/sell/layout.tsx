import type { Metadata } from "next";

const PAGE_TITLE = "Private Consignment & Valuation | RAVO";
const PAGE_DESCRIPTION =
  "Consign fine art, vintage timepieces, and heritage collectibles privately with confidential documentation review and third-party settlement coordination.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/sell" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/sell",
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

export default function SellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
