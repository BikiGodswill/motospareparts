import { NextResponse } from "next/server";
import { serverDb } from "@/lib/supabase/server";

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code"),
    token_hash = url.searchParams.get("token_hash"),
    type = url.searchParams.get("type");
  const next = url.searchParams.get("next") || "/admin/update-password";
  const db = await serverDb();
  const { error } =
    token_hash && ["invite", "recovery"].includes(type)
      ? await db.auth.verifyOtp({ token_hash, type })
      : code
        ? await db.auth.exchangeCodeForSession(code)
        : { error: true };
  const target = error
    ? "/admin/login?error=link"
    : /^\/admin[a-z0-9/-]*$/.test(next)
      ? next
      : "/admin";
  return NextResponse.redirect(new URL(target, url.origin));
}
