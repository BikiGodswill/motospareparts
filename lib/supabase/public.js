import { createClient } from "@supabase/supabase-js";

// cookie-less anonymous client: keeps public pages cacheable
export const publicDb = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
