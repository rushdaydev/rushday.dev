import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

/**
 * Stateless Supabase anon client intended for public cached Server Component reads.
 * Does not touch request cookies so it works seamlessly inside `'use cache'` functions.
 */
export function createPublicSupabaseClient() {
  const { url, anonKey, isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
