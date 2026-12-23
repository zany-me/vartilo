import type { Metadata } from "next";

import { getAdminSession } from "@/lib/admin-auth";
import { AdminClient } from "./admin-client";
import "./admin.css";

export const metadata: Metadata = {
  title: "Vartilo | Admin Console",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  return <AdminClient initialAuthed={Boolean(session)} initialEmail={session?.email ?? null} />;
}

