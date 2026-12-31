"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, MANAGERS } from "@/lib/auth";
import { attempt, must } from "@/lib/admin/result";
import { notifyAdmin } from "@/lib/quotes";
import { quoteRepo } from "@/lib/quoteRepo";
import { sendEmail } from "@/lib/email/send";
import { QUOTE_STATUS, SOURCING } from "@/lib/utils";

export async function setQuoteStatus(id, _previous, form) {
  const { db } = await requireRole(MANAGERS);
  return attempt(async () => {
    const status = form.get("status");
    if (!QUOTE_STATUS[status]) throw new Error("Unknown status");
    must(await db.from("quote_requests").update({ status }).eq("id", id).select("id").single());
    revalidatePath("/admin", "layout");
  });
}

export async function archiveQuote(id, archived) {
  const { db } = await requireRole(MANAGERS);
  return attempt(async () => {
    must(await db.from("quote_requests").update({ archived_at: archived ? new Date().toISOString() : null }).eq("id", id));
    revalidatePath("/admin", "layout");
  }, archived ? "Archived" : "Restored");
}

export async function deleteQuote(id) {
  const { db } = await requireRole(MANAGERS);
  const result = await attempt(async () => { must(await db.from("quote_requests").delete().eq("id", id)); revalidatePath("/admin", "layout"); }, "Deleted");
  if (result.ok) redirect("/admin/quotes");
  return result;
}

export async function resendNotification(id) {
  const { db } = await requireRole(MANAGERS);
  return attempt(async () => {
    const quote = must(await db.from("quote_requests").select("*").eq("id", id).single());
    const settings = { ...must(await db.from("site_settings").select("*").single()), ...must(await db.from("private_settings").select("*").single()) };
    const sent = await notifyAdmin(quote, { repo: quoteRepo(db), send: sendEmail, settings });
    revalidatePath("/admin", "layout");
    if (!sent) throw new Error("Email still failed. See the error on this quote.");
  }, "Notification sent");
}

export async function setSourcing(id, _previous, form) {
  const { db } = await requireRole(MANAGERS);
  return attempt(async () => {
    const sourcing = form.get("sourcing") || null;
    if (sourcing && !SOURCING[sourcing]) throw new Error("Unknown value");
    must(await db.from("quote_requests").update({ sourcing }).eq("id", id).select("id").single());
    revalidatePath("/admin", "layout");
  });
}
