"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Browser client for staff sign in and image uploads. Returns null when not configured. */
export function createBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createBrowserClient(url, anonKey);
}
