import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Appointments & Inquiries | DARBAAR",
  description:
    "Schedule a confidential private consultation or viewing appointment across Mumbai, Geneva, London, Dubai, Singapore, or New York.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Private Appointments & Inquiries | DARBAAR",
    description:
      "Schedule a confidential private consultation or viewing appointment across Mumbai, Geneva, London, Dubai, Singapore, or New York.",
    images: [{ url: "/og-darbaar.png", width: 1200, height: 630, alt: "Contact DARBAAR" }],
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
