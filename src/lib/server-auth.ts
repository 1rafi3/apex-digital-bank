import { NextRequest, NextResponse } from "next/server";
import { getSessionFromCookie, verifyToken, AUTH_COOKIE_NAME, TokenPayload } from "./auth";
import prisma from "./prisma";
import { UserRole } from "@/types";

export interface AuthenticatedUser extends TokenPayload {
  status: string;
}

export async function getAuthenticatedUser(req?: NextRequest): Promise<AuthenticatedUser | null> {
  let token: string | undefined;

  if (req) {
    // Check Authorization header first (Bearer <token>)
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    } else {
      token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    }
  } else {
    const session = await getSessionFromCookie();
    if (!session) return null;
    token = undefined; // Already verified by getSessionFromCookie
    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, email: true, role: true, name: true, status: true },
    });
    if (!dbUser || dbUser.status === "BLOCKED") return null;
    return {
      ...session,
      status: dbUser.status,
    };
  }

  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, role: true, name: true, status: true },
  });

  if (!dbUser || dbUser.status === "BLOCKED") return null;

  return {
    ...payload,
    role: dbUser.role as UserRole,
    status: dbUser.status,
  };
}

export function unauthorizedResponse(message: string = "Unauthorized") {
  return NextResponse.json({ success: false, error: message }, { status: 401 });
}

export function forbiddenResponse(message: string = "Forbidden: Insufficient privileges") {
  return NextResponse.json({ success: false, error: message }, { status: 403 });
}

export async function logAudit(
  userId: string | null,
  action: string,
  details: string,
  ipAddress?: string | null
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        details,
        ipAddress: ipAddress || "127.0.0.1",
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
