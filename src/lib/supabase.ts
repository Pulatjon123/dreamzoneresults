import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/**
 * Null when the env vars are missing → the app falls back to the browser-local prototype store.
 * The publishable key is safe in the frontend: every table is protected by row-level security.
 */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
