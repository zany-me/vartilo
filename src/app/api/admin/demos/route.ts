import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin-auth";
import { getMongoClient } from "@/lib/mongodb";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await getMongoClient();
    const db = client.db();
    const docs = await db
      .collection("demo_requests")
      .find({})
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray();

    const items = docs.map((d) => ({
      id: String(d._id),
      name: String(d.name ?? ""),
      company: String(d.company ?? ""),
      teamSize: String(d.teamSize ?? ""),
      phone: d.phone ? String(d.phone) : null,
      email: d.email ? String(d.email) : null,
      status: (d.status as "new" | "contacted" | "scheduled" | "closed") ?? "new",
      createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : new Date().toISOString(),
    }));

    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error("admin demos fetch failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { ok: false, error: "Could not connect to MongoDB. Check MONGODB_URI." },
      { status: 503 },
    );
  }
}

