'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

import {
  getSupabasePublicConfigError,
  getSupabasePublishableKey,
  getSupabaseUrl,
} from '@/lib/supabase/public';
import type { Database } from '@/types/supabase';

let cachedClient: SupabaseClient<Database> | null = null;

export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  const configError = getSupabasePublicConfigError();

  if (configError) {
    throw new Error(configError);
  }

  if (!cachedClient) {
    cachedClient = createBrowserClient<Database>(
      getSupabaseUrl()!,
      getSupabasePublishableKey(),
    );
  }

  return cachedClient;
}
