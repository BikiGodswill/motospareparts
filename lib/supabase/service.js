import { createClient } from "@supabase/supabase-js";

// bypasses RLS: import only from route handlers and server actions
export function serviceDb() {
  if (typeof window !== "undefined") throw new Error("serviceDb is server only");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
}
