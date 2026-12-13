import type { Metadata } from "next";

const PAGE_TITLE = "Client Vault Sign In | RAVO";
const PAGE_DESCRIPTION =
  "Sign in securely to your RAVO private client vault to review saved holdings, active sourcing mandates, and confidential advisory correspondence.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/login",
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

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
