import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Vault Sign In | DARBAAR",
  description: "Sign in to access your DARBAAR private collection ledger, saved assets, and advisory correspondence.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
