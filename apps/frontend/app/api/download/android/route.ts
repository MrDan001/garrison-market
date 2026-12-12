const androidApkUrl =
  "https://fg3uwdlr4t2605wl.public.blob.vercel-storage.com/android/garrison-market-arm64-v1.0.0.apk";

export const runtime = "nodejs";

export async function GET() {
  const upstream = await fetch(androidApkUrl, {
    cache: "force-cache",
  });

  if (!upstream.ok || !upstream.body) {
    return new Response("The Android installer is temporarily unavailable.", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const headers = new Headers({
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": 'attachment; filename="Garrison market.apk"',
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
    "X-Content-Type-Options": "nosniff",
  });

  const contentLength = upstream.headers.get("content-length");
  if (contentLength) headers.set("Content-Length", contentLength);

  return new Response(upstream.body, { status: 200, headers });
}
