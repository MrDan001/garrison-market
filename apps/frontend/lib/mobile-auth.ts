import "server-only";
import crypto from "node:crypto";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { isActiveForRole } from "@/lib/auth";

export async function getMobileSession(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const match = /^Bearer ([A-Za-z0-9_-]{40,100})$/.exec(authorization);
  if (!match) return null;
  const tokenHash = crypto.createHash("sha256").update(match[1]).digest("hex");
  const session = await prisma.mobileSession.findUnique({
    where: { tokenHash },
    include: { user: { select: { id: true, email: true, role: true, status: true, fullName: true, storeName: true, currencyCode: true, businessCountry: true, ownerId: true } } },
  });
  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null;
  if (!isActiveForRole(session.user.role, session.user.status)) return null;
  await prisma.mobileSession.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } });
  return { sessionId: session.id, user: session.user };
}