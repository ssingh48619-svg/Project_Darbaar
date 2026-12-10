import { NextResponse } from "next/server";

function getBackendApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return "http://localhost:5001/api";
  return "";
}

export async function GET(request: Request) {
  const backendApi = getBackendApiBase();
  if (!backendApi) {
    return NextResponse.json(
      {
        success: false,
        count: 0,
        assets: [],
        error: "Backend API configuration (NEXT_PUBLIC_API_URL) is missing.",
      },
      { status: 503 }
    );
  }

  const { search } = new URL(request.url);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${backendApi}/assets${search}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return NextResponse.json(
        { success: false, count: 0, assets: [], error: `Upstream returned ${res.status}` },
        { status: res.status }
      );
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { success: false, count: 0, assets: [], error: "Unable to reach backend catalogue service." },
      { status: 502 }
    );
  }
}
