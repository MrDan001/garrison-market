import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "@/lib/mobile-auth";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  try {
    const session = await getMobileSession(request);
    if (!session) return NextResponse.json({ message: "Session expired. Please sign in again." }, { status: 401 });
    return NextResponse.json({ user: session.user }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Unable to verify session." }, { status: 500 });
  }
}