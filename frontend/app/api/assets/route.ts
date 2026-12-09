import { NextResponse } from "next/server";

const BACKEND_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export async function GET(request: Request) {
  const { search } = new URL(request.url);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${BACKEND_API}/assets${search}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return NextResponse.json({ success: true, count: 0, assets: [] });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ success: true, count: 0, assets: [] });
  }
}
