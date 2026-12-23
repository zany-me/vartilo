import { NextResponse, type NextRequest } from "next/server";

import { demoSchema } from "@/lib/demo-schema";

const HOURLY_LIMIT = 5;
const ONE_HOUR_MS = 60 * 60 * 1000;
const recentRequests = new Map<string, number[]>();

async function visitorKey(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${day}:${ip}`));
  return Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const parsed = demoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  // Hidden field: only automated form fillers complete it.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  const key = await visitorKey(request);
  const now = Date.now();
  const recent = (recentRequests.get(key) ?? []).filter((ts) => now - ts < ONE_HOUR_MS);
  if (recent.length >= HOURLY_LIMIT) {
    recentRequests.set(key, recent);
    return NextResponse.json({ ok: false, reason: "limit" }, { status: 429 });
  }

  recent.push(now);
  recentRequests.set(key, recent);

  return NextResponse.json({ ok: true });
}

