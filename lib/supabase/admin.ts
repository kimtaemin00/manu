import 'server-only';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import {
  getSupabaseAdminConfigError,
  getSupabaseSecretKey,
  getSupabaseUrl,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/config';
import type { Database } from '@/types/supabase';

let cachedAdminClient: SupabaseClient<Database> | null = null;

export { getSupabaseAdminConfigError, isSupabaseAdminConfigured };

export function getSupabaseAdminClient(): SupabaseClient<Database> {
  const configError = getSupabaseAdminConfigError();

  if (configError) {
    throw new Error(configError);
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createClient<Database>(
      getSupabaseUrl()!,
      getSupabaseSecretKey(),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  }

  return cachedAdminClient;
}
