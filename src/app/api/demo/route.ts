import { NextResponse, type NextRequest } from "next/server";

import { demoSchema } from "@/lib/demo-schema";
import { getMongoClient } from "@/lib/mongodb";

const HOURLY_LIMIT = 5;
const ONE_HOUR_MS = 60 * 60 * 1000;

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

  try {
    const client = await getMongoClient();
    const db = client.db();
    const collection = db.collection("demo_requests");

    const key = await visitorKey(request);
    const oneHourAgo = new Date(Date.now() - ONE_HOUR_MS);
    const recentCount = await collection.countDocuments({
      visitorKey: key,
      createdAt: { $gte: oneHourAgo },
    });

    if (recentCount >= HOURLY_LIMIT) {
      return NextResponse.json({ ok: false, reason: "limit" }, { status: 429 });
    }

    await collection.insertOne({
      name: parsed.data.name,
      company: parsed.data.company,
      teamSize: parsed.data.teamSize,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      status: "new",
      visitorKey: key,
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("demo request failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ ok: false, reason: "unavailable" }, { status: 503 });
  }
}
