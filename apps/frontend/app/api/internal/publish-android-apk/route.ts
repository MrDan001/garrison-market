import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 300;

const artifactUrl = "https://expo.dev/artifacts/eas/QcIOxmhTAnkFMWRbfGa78oWehrX6jCz3k6WRPrndeuo.apk";
const pathname = "android/garrison-market-arm64-v1.0.0.apk";

export async function GET(request: Request) {
  const supplied = new URL(request.url).searchParams.get("key");
  const expected = process.env.GARRISON_APK_RELEASE_KEY;
  if (!expected || !supplied || supplied !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!blobToken) {
    return NextResponse.json({ error: "Blob storage is not configured" }, { status: 500 });
  }

  const upstream = await fetch(artifactUrl, { cache: "no-store" });
  if (!upstream.ok) {
    return NextResponse.json({ error: "Expo artifact download failed", status: upstream.status }, { status: 502 });
  }

  const bytes = Buffer.from(await upstream.arrayBuffer());
  if (bytes.length < 1024 * 1024 || bytes.length > 100 * 1024 * 1024 ||
      bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    return NextResponse.json({ error: "Downloaded artifact failed APK size/signature validation" }, { status: 422 });
  }

  const blob = await put(pathname, bytes, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/vnd.android.package-archive",
    token: blobToken,
  });

  return NextResponse.json({ pathname: blob.pathname, url: blob.url, size: bytes.length });
}
