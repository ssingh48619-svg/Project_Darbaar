import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About DARBAAR | Founder Story & Advisory Ethos",
  description:
    "Learn why DARBAAR was built—bridging India's royal heritage with independent laboratory verification and confidential private treaty advisory.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About DARBAAR | Founder Story & Advisory Ethos",
    description:
      "Learn why DARBAAR was built—bridging India's royal heritage with independent laboratory verification and confidential private treaty advisory.",
    images: [{ url: "/og-darbaar.png", width: 1200, height: 630, alt: "About DARBAAR" }],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
