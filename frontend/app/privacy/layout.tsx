import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy & Client Discretion Policy | DARBAAR",
  description:
    "How DARBAAR protects collector anonymity, KYC records, and encrypted archival dossiers under strict confidentiality standards.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
