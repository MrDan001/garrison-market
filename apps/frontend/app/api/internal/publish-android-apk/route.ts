import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const sourceUrl = "https://expo.dev/artifacts/eas/4IbBzMd_GNdcCG3aY1Wed8DFJj01pMoncTF37AYYuqc.apk";

export async function GET() {
  try {
    const response = await fetch(sourceUrl, { cache: "no-store" });
    if (!response.ok) return NextResponse.json({ error: "Installer retrieval failed" }, { status: 502 });
    const apk = await response.arrayBuffer();
    if (apk.byteLength < 15_000_000 || apk.byteLength > 30_000_000) {
      return NextResponse.json({ error: "Unexpected APK size", bytes: apk.byteLength }, { status: 422 });
    }
    const blob = await put("android/garrison-market-arm64-v1.0.0.apk", apk, {
      access: "public", contentType: "application/vnd.android.package-archive",
      addRandomSuffix: false, allowOverwrite: true,
    });
    return NextResponse.json({ url: blob.url, pathname: blob.pathname, bytes: apk.byteLength });
  } catch {
    return NextResponse.json({ error: "APK publication failed" }, { status: 500 });
  }
}
