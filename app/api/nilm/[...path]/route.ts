import { NextRequest, NextResponse } from "next/server";

const NILM_API_URL = (process.env.NILM_API_BASE_URL || process.env.NEXT_PUBLIC_NILM_API_BASE_URL || "").replace(/\/$/, "");

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if (!NILM_API_URL) {
    return NextResponse.json({ detail: "NILM_API_BASE_URL is not configured" }, { status: 503 });
  }

  const { path } = await context.params;
  const url = new URL(`${NILM_API_URL}/${path.join("/")}`);
  url.search = request.nextUrl.search;
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const response = await fetch(url, {
    method: request.method,
    headers: request.headers.has("content-type") ? { "content-type": request.headers.get("content-type")! } : undefined,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
  });

  const headers = new Headers();
  for (const header of ["content-type", "content-disposition"]) {
    const value = response.headers.get(header);
    if (value) headers.set(header, value);
  }

  return new NextResponse(response.body, { status: response.status, headers });
}

export const GET = proxy;
export const POST = proxy;
