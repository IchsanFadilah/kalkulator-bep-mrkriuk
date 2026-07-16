import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth-server";
import { getStoreBackend } from "@/lib/store";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    ok: true,
    authenticated,
    store: getStoreBackend(),
  });
}
