import type { Metadata } from "next";

const PAGE_TITLE = "Terms, Buyer & Seller Policies | RAVO";
const PAGE_DESCRIPTION =
  "Review RAVO's terms of advisory, buyer terms, consignment agreement, cancellation policy, and third-party settlement disclosures.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/terms" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/terms",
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

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
