import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 300;

const EXPO_APK_URL =
  "https://expo.dev/artifacts/eas/4q7igzBFw-_nvm4Ogv3gjKH7NXrw-rKzl700PFO5YfE.apk";

export async function POST(request: Request) {
  const expectedSecret = process.env.APK_MIGRATION_SECRET;
  const authorization = request.headers.get("authorization");
  const querySecret = new URL(request.url).searchParams.get("key");

  if (
    !expectedSecret ||
    (authorization !== `Bearer ${expectedSecret}` && querySecret !== expectedSecret)
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Blob storage is not configured" }, { status: 503 });
  }

  const source = await fetch(EXPO_APK_URL, { redirect: "follow", cache: "no-store" });
  if (!source.ok || !source.body) {
    return NextResponse.json(
      { error: "The Android installer could not be retrieved from the build host" },
      { status: 502 },
    );
  }

  const contentLength = Number(source.headers.get("content-length") || 0);
  if (contentLength > 150 * 1024 * 1024) {
    return NextResponse.json({ error: "Installer exceeds the upload size limit" }, { status: 413 });
  }

  const blob = await put("releases/garrison-market-1.0.0.apk", source.body, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/vnd.android.package-archive",
    cacheControlMaxAge: 31_536_000,
  });

  return NextResponse.json({
    url: blob.url,
    pathname: blob.pathname,
    contentType: "application/vnd.android.package-archive",
  });
}
