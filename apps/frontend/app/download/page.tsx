import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownToLine, ArrowLeft, CheckCircle2, Smartphone } from "lucide-react";

export const metadata: Metadata = {
  title: "Download the Garrison Market App",
  description:
    "Download the compact Garrison Market Android app and manage your inventory and business operations from your phone.",
  alternates: { canonical: "/download" },
};

const androidApkUrl =
  "https://fg3uwdlr4t2605wl.public.blob.vercel-storage.com/android/garrison-market-arm64-v1.0.0.apk";

export default function DownloadPage() {
  return (
    <main className="min-h-screen bg-[#0a0c12] text-[#F1EEE3] px-5 py-12 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#F1EEE3]/60 hover:text-[#E55345] transition-colors"
        >
          <ArrowLeft size={16} /> Back to Garrison Market
        </Link>

        <section className="mt-12 sm:mt-16 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E55345]">
            Garrison Market for mobile
          </p>
          <h1 className="mt-4 text-4xl sm:text-6xl font-black tracking-tight leading-[1.05]">
            Your business, <span className="text-[#E55345]">within reach.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-8 text-[#F1EEE3]/65">
            Take inventory, sales and everyday business operations with you.
            Download the Android app and sign in with your Garrison Market account.
          </p>
        </section>

        <section className="mt-12 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="border border-white/10 bg-[#111827] p-7 sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-14 w-14 items-center justify-center bg-[#E55345] text-[#0a0c12]">
                <Smartphone size={28} strokeWidth={2.2} />
              </div>
              <span className="border border-[#E55345]/40 bg-[#E55345]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#F28B80]">
                Compact Android build
              </span>
            </div>
            <h2 className="mt-8 text-2xl font-extrabold">Garrison Market for Android</h2>
            <p className="mt-3 text-sm leading-7 text-[#F1EEE3]/60">
              Install the Android application directly on your device. This is an early-access
              preview build while the public release is being prepared.
            </p>
            <a
              href={androidApkUrl}
              download
              className="mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-3 bg-[#E55345] px-7 py-4 text-sm font-black uppercase tracking-wider text-[#0a0c12] transition hover:bg-[#F1EEE3]"
            >
              <ArrowDownToLine size={18} /> Download Android APK
            </a>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#F1EEE3]/45">
              <span>Version 1.0.0</span>
              <span>19.2 MB</span>
              <span>ARM64 Android devices</span>
            </div>
            <p className="mt-5 border-l-2 border-[#E55345] pl-4 text-xs leading-6 text-[#F1EEE3]/55">
              This compact installer is built for ARM64 (64-bit) Android devices. Older
              32-bit-only Android devices are not supported by this build.
            </p>
          </div>

          <aside className="border border-white/10 bg-[#111827]/70 p-7 sm:p-8">
            <h2 className="text-lg font-extrabold">Install in a few steps</h2>
            <ol className="mt-6 space-y-5">
              {[
                "Tap Download Android APK and wait for the file to finish downloading.",
                "Open the downloaded APK from your device's Downloads folder.",
                "If Android asks, allow your browser or file manager to install this app.",
                "Complete installation, open Garrison Market and sign in.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3 text-sm leading-6 text-[#F1EEE3]/65">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-[#E55345]/50 text-[11px] font-bold text-[#E55345]">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-7 border-t border-white/10 pt-5 text-xs leading-6 text-[#F1EEE3]/45">
              Android may display a security prompt because this preview is installed directly
              rather than through Google Play. Only install the APK downloaded from this official page.
            </p>
          </aside>
        </section>

        <section className="mt-8 flex flex-col gap-3 border border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold">Using an iPhone or iPad?</h2>
            <p className="mt-1 text-sm text-[#F1EEE3]/55">
              The iOS app is not available for download yet. You can continue using Garrison Market on the web.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex shrink-0 items-center justify-center gap-2 border border-white/20 px-5 py-3 text-sm font-bold hover:border-[#E55345] hover:text-[#E55345] transition-colors"
          >
            Sign in to web app <CheckCircle2 size={16} />
          </Link>
        </section>

        <p className="mt-10 text-center text-xs text-[#F1EEE3]/35">
          Need help installing? Contact the Garrison Market team through the support options on the website.
        </p>
      </div>
    </main>
  );
}
