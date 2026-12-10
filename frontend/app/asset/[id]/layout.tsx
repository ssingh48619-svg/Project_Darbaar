import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://project-darbaar.vercel.app";

function getBackendBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return "http://localhost:5001/api";
  return "";
}

async function fetchPublicAsset(id: string): Promise<any | null> {
  const base = getBackendBaseUrl();
  if (!base) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${base}/assets/${encodeURIComponent(id)}`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.asset || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const asset = await fetchPublicAsset(id);

  if (!asset) {
    return {
      title: "Catalogue Entry | DARBAAR",
      description:
        "Review condition notes, provenance documentation stage, and private advisory details at DARBAAR.",
      alternates: { canonical: `/asset/${encodeURIComponent(id)}` },
    };
  }

  const pageTitle = `${String(asset.title).slice(0, 48)} | DARBAAR`;
  const prefix = asset.isDemonstration ? "Demonstration entry (not for sale): " : "";
  const description = `${prefix}${asset.title} by ${asset.makerOrArtist}. ${asset.summary || ""}`.slice(
    0,
    158
  );

  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical: `/asset/${encodeURIComponent(asset.slug || id)}` },
    openGraph: {
      title: pageTitle,
      description,
      url: `/asset/${encodeURIComponent(asset.slug || id)}`,
      siteName: "DARBAAR",
      images: [{ url: "/og-darbaar.png", width: 1200, height: 630, alt: asset.title }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: ["/og-darbaar.png"],
    },
  };
}

export default async function AssetDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const asset = await fetchPublicAsset(id);

  // Publish factual CreativeWork JSON-LD only (never misleading Offers, InStock, or seller guarantees)
  const structuredData = asset
    ? {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: asset.title,
        creator: asset.makerOrArtist
          ? { "@type": "Person", name: asset.makerOrArtist }
          : undefined,
        dateCreated: asset.year || undefined,
        description: asset.summary || asset.conditionSummary,
        url: `${BASE_URL}/asset/${encodeURIComponent(asset.slug || id)}`,
        isBasedOn: asset.isDemonstration ? "Illustrative Demonstration Record" : undefined,
      }
    : null;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      {children}
    </>
  );
}
