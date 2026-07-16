import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth-server";
import { mergeInvestment } from "@/lib/investment";
import {
  getSharedInvestment,
  getStoreBackend,
  setSharedInvestment,
} from "@/lib/store";
import type { InvestmentPackages } from "@/types";

/** Public + Admin: baca harga paket Booth/Gerobak shared. */
export async function GET() {
  try {
    const packages = await getSharedInvestment();
    return NextResponse.json(
      { ok: true, packages, store: getStoreBackend() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("[api/investment GET]", e);
    return NextResponse.json(
      { ok: false, error: "Gagal memuat investment." },
      { status: 500 }
    );
  }
}

/** Admin only: simpan harga paket. */
export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  let body: { packages?: InvestmentPackages };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Body JSON tidak valid." },
      { status: 400 }
    );
  }

  if (!body.packages || typeof body.packages !== "object") {
    return NextResponse.json(
      { ok: false, error: "Field packages wajib." },
      { status: 400 }
    );
  }

  const merged = mergeInvestment(body.packages);
  const ok = await setSharedInvestment(merged);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan ke store." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    packages: merged,
    store: getStoreBackend(),
  });
}
