export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Logged out successfully" });
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });
  response.cookies.set("apex_bank_2fa_pending", "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });
  return response;
}
