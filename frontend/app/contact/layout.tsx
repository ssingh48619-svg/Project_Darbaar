import type { Metadata } from "next";

const PAGE_TITLE = "Private Appointments & Inquiries | DARBAAR";
const PAGE_DESCRIPTION =
  "Submit a confidential consultation, acquisition mandate, or partner-coordinated viewing enquiry directly to the DARBAAR private advisory desk.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/contact",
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

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
