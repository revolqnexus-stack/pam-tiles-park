/**
 * Supabase is optional. Without these variables the site runs on the demo
 * data layer and the admin area shows a read only demo.
 *
 * Only the public URL and anon key are used. Row Level Security policies in
 * supabase/migrations decide what each request may read or write. The service
 * role key is never needed by this app and must never be exposed.
 */
export function getSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

/** Products come from Supabase only when explicitly switched on. */
export function shouldUseSupabaseCatalogue(): boolean {
  return isSupabaseConfigured() && process.env.CATALOGUE_SOURCE === "supabase";
}
