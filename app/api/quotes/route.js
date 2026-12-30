import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { quoteSchema, fieldErrors } from "@/lib/validation";
import { createQuote } from "@/lib/quotes";
import { quoteRepo } from "@/lib/quoteRepo";
import { serviceDb } from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/send";
import { siteUrl } from "@/lib/utils";

const fail = (error, status, errors) =>
  NextResponse.json({ error, errors }, { status });

export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(siteUrl()).origin)
    return fail("Request not allowed.", 403);
  if (Number(request.headers.get("content-length") || 0) > 20000)
    return fail("Request too large.", 413);

  const body = await request.json().catch(() => null);
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success)
    return fail(
      "Please check the highlighted fields.",
      400,
      fieldErrors(parsed.error),
    );

  try {
    const db = serviceDb();
    // x-real-ip is set by the host (e.g. Vercel); confirm your host overwrites it
    const ip =
      request.headers.get("x-real-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const limit = async (key, max, seconds) =>
      (
        await db.rpc("hit_rate_limit", {
          p_key: createHash("sha256").update(key).digest("hex"),
          p_max: max,
          p_window: seconds,
        })
      ).data;
    if (
      !(await limit(`ip:${ip}`, 5, 600)) ||
      !(await limit(`mail:${parsed.data.email.toLowerCase()}`, 3, 3600))
    )
      return fail("Too many requests. Please try again later.", 429);

    const [pub, priv] = await Promise.all([
      db.from("site_settings").select("*").single(),
      db.from("private_settings").select("*").single(),
    ]);
    if (pub.error) throw pub.error;
    const result = await createQuote(parsed.data, {
      repo: quoteRepo(db),
      send: sendEmail,
      settings: { ...pub.data, ...priv.data },
    });
    if (result.error) return fail(result.error, 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Quote request failed", error);
    return fail("We could not send your request. Please try again.", 500);
  }
}
