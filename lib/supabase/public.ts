const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
const isSupabaseDisabled = process.env.NEXT_PUBLIC_SUPABASE_DISABLED === 'true';

function resolveSupabaseUrl(value: string): string | null {
  if (!value) {
    return null;
  }

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      return `${url.origin}`.replace(/\/+$/, '');
    } catch {
      return null;
    }
  }

  const projectRefMatch = value.match(/postgres\.([a-z0-9]+):/i);

  if (!projectRefMatch?.[1]) {
    return null;
  }

  return `https://${projectRefMatch[1]}.supabase.co`;
}

const supabaseUrl = resolveSupabaseUrl(rawSupabaseUrl);

export function getSupabaseUrl(): string | null {
  return supabaseUrl;
}

export function getSupabasePublishableKey(): string {
  return supabasePublishableKey;
}

export function isSupabaseExplicitlyDisabled(): boolean {
  return isSupabaseDisabled;
}

export function isSupabasePublicConfigured(): boolean {
  return !isSupabaseDisabled && Boolean(supabaseUrl && supabasePublishableKey);
}

export function getSupabasePublicConfigError(): string | null {
  if (isSupabaseDisabled) {
    return 'Supabase 연결이 로컬 개발 환경에서 비활성화되어 있습니다.';
  }

  if (!rawSupabaseUrl) {
    return 'NEXT_PUBLIC_SUPABASE_URL이 설정되지 않았습니다.';
  }

  if (!supabaseUrl) {
    return 'NEXT_PUBLIC_SUPABASE_URL에서 Supabase 프로젝트 URL을 해석하지 못했습니다.';
  }

  if (!supabasePublishableKey) {
    return 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY가 설정되지 않았습니다.';
  }

  return null;
}
