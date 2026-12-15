import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Backend is running",
    time: new Date().toISOString(),
  })
}