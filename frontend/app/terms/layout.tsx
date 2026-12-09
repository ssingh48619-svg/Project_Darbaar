import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Private Treaty & Advisory | DARBAAR",
  description:
    "Scope of advisory services, independent condition opinions, demonstration notices, and governing law for private treaty contracts.",
  alternates: { canonical: "/terms" },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
