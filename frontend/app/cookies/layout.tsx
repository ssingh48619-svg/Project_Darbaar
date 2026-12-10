import type { Metadata } from "next";

const PAGE_TITLE = "Cookie & Storage Policy | DARBAAR";
const PAGE_DESCRIPTION =
  "Review how DARBAAR uses essential authentication cookies, browser storage preferences, and session controls.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/cookies" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/cookies",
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

export default function CookiesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
