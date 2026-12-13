import type { Metadata } from "next";

const PAGE_TITLE = "Provenance & Authentication | RAVO";
const PAGE_DESCRIPTION =
  "Explore RAVO's verification methodology: archival title tracing, third-party laboratory testing, independent condition reports, and sample dossiers.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/provenance" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/provenance",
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

export default function ProvenanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
