"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { browserDb } from "@/lib/supabase/browser";

const MODES = {
  login: { title: "Admin sign in", button: "Sign in", fields: ["email", "password"] },
  reset: { title: "Reset password", button: "Send reset link", fields: ["email"] },
  update: { title: "Set a new password", button: "Save password", fields: ["password"] },
};

export default function AuthForm({ mode, notice }) {
  const router = useRouter();
  const [state, setState] = useState({ busy: false, message: notice || "" });
  const { title, button, fields } = MODES[mode];

  async function submit(e) {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true, message: "" });
    const auth = browserDb().auth;
    const { error } = mode === "login" ? await auth.signInWithPassword({ email, password })
      : mode === "reset" ? await auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/admin/update-password` })
      : await auth.updateUser({ password });
    if (error) return setState({ busy: false, message: error.message });
    if (mode === "reset") return setState({ busy: false, message: "If that address has an account, a reset link is on its way." });
    router.replace("/admin");
    router.refresh();
  }
  return (
    <form onSubmit={submit} className="gradient-border mx-auto mt-24 w-[calc(100%-2rem)] max-w-sm space-y-4 p-6">
      <img src="/logo.png" alt="Motorcycle Parts & Accessories" className="mx-auto h-28 w-28" />
      <h1 className="text-3xl font-bold">{title}</h1>
      {fields.includes("email") && <label className="block"><span className="label">Email</span><input name="email" type="email" required autoComplete="email" className="input" /></label>}
      {fields.includes("password") && <label className="block"><span className="label">Password</span><input name="password" type="password" required minLength={mode === "update" ? 10 : undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} className="input" /></label>}
      {state.message && <p role="alert" className="text-sm text-racing">{state.message}</p>}
      <button className="btn btn-red w-full" disabled={state.busy}>{state.busy ? "Please wait..." : button}</button>
      {mode === "login" && <Link href="/admin/reset" className="block text-center text-sm text-white/60">Forgot password?</Link>}
      {mode === "reset" && <Link href="/admin/login" className="block text-center text-sm text-white/60">Back to sign in</Link>}
    </form>
  );
}
