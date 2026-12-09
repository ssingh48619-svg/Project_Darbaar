import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Collector Account | DARBAAR",
  description: "Register for a private DARBAAR collector account with email OTP verification.",
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
