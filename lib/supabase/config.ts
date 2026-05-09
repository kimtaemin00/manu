import {
  getSupabasePublicConfigError as getPublicConfigError,
  getSupabaseUrl,
} from '@/lib/supabase/public';

const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim() ?? '';

export { getSupabaseUrl };

export function getSupabaseSecretKey(): string {
  return supabaseSecretKey;
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && supabaseSecretKey);
}

export function getSupabaseAdminConfigError(): string | null {
  const publicConfigError = getPublicConfigError();

  if (publicConfigError) {
    return publicConfigError;
  }

  if (!supabaseSecretKey) {
    return 'SUPABASE_SECRET_KEY가 설정되지 않았습니다.';
  }

  return null;
}
