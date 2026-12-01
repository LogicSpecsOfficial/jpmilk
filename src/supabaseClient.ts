import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type SupabaseEnv = { url: string; key: string };

const PLACEHOLDERS = ["your-project-ref", "your-publishable-key", "your-anon-key"];

export function readSupabaseEnv(): SupabaseEnv | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
  if (!url || !key) return null;
  if (PLACEHOLDERS.some((placeholder) => url.includes(placeholder) || key.includes(placeholder))) return null;
  return { url, key };
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const env = readSupabaseEnv();
  if (!env) throw new Error("Supabase env is missing");
  if (!client) {
    client = createClient(env.url, env.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
