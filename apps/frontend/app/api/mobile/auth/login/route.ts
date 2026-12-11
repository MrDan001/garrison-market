import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isActiveForRole } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const deviceName = typeof body.deviceName === "string" ? body.deviceName.slice(0, 120) : null;
    if (!email || !password || email.length > 254 || password.length > 256) {
      return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
    }

    const ip = await getClientIp();
    const [emailLimit, ipLimit] = await Promise.all([
      checkRateLimit(`mobile-login:email:${email}`, { max: 6, windowMs: 10 * 60 * 1000 }),
      checkRateLimit(`mobile-login:ip:${ip}`, { max: 25, windowMs: 10 * 60 * 1000 }),
    ]);
    if (!emailLimit.allowed || !ipLimit.allowed) {
      const retry = Math.max(emailLimit.retryAfterSeconds, ipLimit.retryAfterSeconds);
      return NextResponse.json({ message: `Too many attempts. Try again in ${Math.ceil(retry / 60)} min.` }, { status: 429 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, password: true, role: true, status: true, fullName: true, storeName: true, currencyCode: true, businessCountry: true, ownerId: true },
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }
    if (!isActiveForRole(user.role, user.status)) {
      return NextResponse.json({ message: user.status.toLowerCase() === "pending" ? "Your account is awaiting approval." : "This account cannot sign in right now." }, { status: 403 });
    }

    // Native sessions are independent from the web cookie's single-session token.
    // Logging in on mobile therefore does not unexpectedly sign the user out of the website.
    const rawToken = crypto.randomBytes(32).toString("base64url");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await prisma.mobileSession.create({ data: { userId: user.id, tokenHash, deviceName, expiresAt } });

    return NextResponse.json({
      token: rawToken,
      expiresAt: expiresAt.toISOString(),
      user: { id: user.id, email: user.email, role: user.role, status: user.status, fullName: user.fullName, storeName: user.storeName, currencyCode: user.currencyCode, businessCountry: user.businessCountry, ownerId: user.ownerId },
    }, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Mobile login failed:", error);
    return NextResponse.json({ message: "Unable to sign in right now." }, { status: 500 });
  }
}