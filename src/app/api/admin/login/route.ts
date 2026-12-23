import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_COOKIE, authenticateAdminFromDb, createSessionToken } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";

  try {
    const admin = await authenticateAdminFromDb(email, password);
    if (!admin) {
      return NextResponse.json({ ok: false, error: "Invalid email or password." }, { status: 401 });
    }

    const token = createSessionToken(admin.email, admin.role);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("admin login failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { ok: false, error: "Database unavailable. Check MONGODB_URI." },
      { status: 503 },
    );
  }
}
