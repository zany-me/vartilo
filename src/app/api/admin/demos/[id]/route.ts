import { ObjectId } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";

import { getAdminSession } from "@/lib/admin-auth";
import { getMongoClient } from "@/lib/mongodb";

const VALID_STATUSES = new Set(["new", "contacted", "scheduled", "closed"]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ ok: false, error: "Invalid ID" }, { status: 400 });
  }

  let body: { status?: unknown };
  try {
    body = (await request.json()) as { status?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
  }

  if (typeof body.status !== "string" || !VALID_STATUSES.has(body.status)) {
    return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    await client
      .db()
      .collection("demo_requests")
      .updateOne({ _id: new ObjectId(id) }, { $set: { status: body.status } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin demo update failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 503 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ ok: false, error: "Invalid ID" }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    await client.db().collection("demo_requests").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin demo delete failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 503 });
  }
}

