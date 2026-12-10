import { NextResponse } from "next/server";

function getBackendApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return "http://localhost:5001/api";
  return "";
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const backendApi = getBackendApiBase();
  if (!backendApi) {
    return NextResponse.json(
      {
        success: false,
        count: 0,
        relatedAssets: [],
        error: "Backend API configuration (NEXT_PUBLIC_API_URL) is missing.",
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${backendApi}/assets/${encodeURIComponent(id)}/related`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    const data = await res.json().catch(() => ({ success: false, count: 0, relatedAssets: [] }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, count: 0, relatedAssets: [], error: "Unable to reach backend catalogue service." },
      { status: 502 }
    );
  }
}
