import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

import {
  getSupabasePublishableKey,
  getSupabaseUrl,
  isSupabasePublicConfigured,
} from '@/lib/supabase/public';
import { isSupabaseUnavailableError } from '@/lib/supabase/errors';
import type { Database } from '@/types/supabase';

export async function updateSupabaseSession(request: NextRequest) {
  if (!isSupabasePublicConfigured()) {
    return NextResponse.next();
  }

  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient<Database>(
    getSupabaseUrl()!,
    getSupabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const cookie of cookiesToSet) {
            response.cookies.set(cookie.name, cookie.value, cookie.options);
          }
        },
      },
    },
  );

  try {
    await supabase.auth.getUser();
  } catch (error) {
    if (!isSupabaseUnavailableError(error)) {
      throw error;
    }
  }

  return response;
}
