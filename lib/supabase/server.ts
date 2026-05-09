import 'server-only';

import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';

import {
  getSupabasePublicConfigError,
  getSupabasePublishableKey,
  getSupabaseUrl,
} from '@/lib/supabase/public';
import type { Database } from '@/types/supabase';

export async function createSupabaseServerClient(): Promise<SupabaseClient<Database>> {
  const configError = getSupabasePublicConfigError();

  if (configError) {
    throw new Error(configError);
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(
    getSupabaseUrl()!,
    getSupabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // Cookie writes are handled in middleware and route handlers.
        },
      },
    },
  );
}

export function createSupabaseRouteHandlerClient(
  request: NextRequest,
): {
  supabase: SupabaseClient<Database>;
  cookieResponse: NextResponse;
} {
  const configError = getSupabasePublicConfigError();

  if (configError) {
    throw new Error(configError);
  }

  const cookieResponse = new NextResponse();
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
            cookieResponse.cookies.set(cookie.name, cookie.value, cookie.options);
          }
        },
      },
    },
  );

  return { supabase, cookieResponse };
}

export function applySupabaseCookies(
  response: NextResponse,
  cookieResponse: NextResponse,
): NextResponse {
  for (const cookie of cookieResponse.cookies.getAll()) {
    response.cookies.set(cookie);
  }

  return response;
}
