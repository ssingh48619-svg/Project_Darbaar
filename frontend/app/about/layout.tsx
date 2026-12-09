import type { Metadata } from "next";

const ABOUT_TITLE = "About DARBAAR | Our Story";
const ABOUT_DESCRIPTION =
  "Learn why DARBAAR was built, bridging India's royal heritage with independent laboratory verification, transparent grading, and private treaty counsel.";

export const metadata: Metadata = {
  title: { absolute: ABOUT_TITLE },
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: {
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    url: "/about",
    siteName: "DARBAAR",
    images: [{ url: "/og-darbaar.png", width: 1200, height: 630, alt: ABOUT_TITLE }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    images: ["/og-darbaar.png"],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
