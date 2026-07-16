import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth-server";
import { mergePresets } from "@/lib/presets";
import { getSharedPresets, getStoreBackend, setSharedPresets } from "@/lib/store";
import type { ScenarioPresets } from "@/types";

/** Public + Admin: baca skenario shared (Low/Mid/High/Super). */
export async function GET() {
  try {
    const presets = await getSharedPresets();
    return NextResponse.json(
      { ok: true, presets, store: getStoreBackend() },
      {
        headers: {
          // Data bisa berubah setelah admin simpan — jangan cache agresif
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (e) {
    console.error("[api/presets GET]", e);
    return NextResponse.json(
      { ok: false, error: "Gagal memuat presets." },
      { status: 500 }
    );
  }
}

/** Admin only: simpan seluruh presets. */
export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  let body: { presets?: ScenarioPresets };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Body JSON tidak valid." },
      { status: 400 }
    );
  }

  if (!body.presets || typeof body.presets !== "object") {
    return NextResponse.json(
      { ok: false, error: "Field presets wajib." },
      { status: 400 }
    );
  }

  const merged = mergePresets(body.presets);
  const ok = await setSharedPresets(merged);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan ke store." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    presets: merged,
    store: getStoreBackend(),
  });
}
