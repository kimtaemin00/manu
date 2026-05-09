import { NextRequest, NextResponse } from 'next/server';

import { sanitizeRedirectPath } from '@/lib/navigation';
import { applySupabaseCookies, createSupabaseRouteHandlerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const nextPath = sanitizeRedirectPath(request.nextUrl.searchParams.get('next'));

  if (!code) {
    return NextResponse.redirect(new URL(`/auth/sign-in?next=${encodeURIComponent(nextPath)}`, request.url));
  }

  const { supabase, cookieResponse } = createSupabaseRouteHandlerClient(request);
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const response = NextResponse.redirect(
      new URL(`/auth/sign-in?next=${encodeURIComponent(nextPath)}&error=callback`, request.url),
    );
    return applySupabaseCookies(response, cookieResponse);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const response = NextResponse.redirect(
      new URL(`/auth/sign-in?next=${encodeURIComponent(nextPath)}&error=session`, request.url),
    );
    return applySupabaseCookies(response, cookieResponse);
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  const redirectTarget = profile
    ? nextPath
    : `/profile/setup?next=${encodeURIComponent(nextPath)}`;
  const response = NextResponse.redirect(new URL(redirectTarget, request.url));

  return applySupabaseCookies(response, cookieResponse);
}
