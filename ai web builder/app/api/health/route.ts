import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    product: "Forge Studio",
    version: "5.0.0",
    timestamp: Date.now()
  });
}
