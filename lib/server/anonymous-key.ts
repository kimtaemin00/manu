import 'server-only';

import type { NextRequest, NextResponse } from 'next/server';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

interface AnonymousKeyResult {
  key: string;
  shouldSetCookie: boolean;
}

export function getOrCreateAnonymousKey(
  request: NextRequest,
  cookieName: string,
): AnonymousKeyResult {
  const existingKey = request.cookies.get(cookieName)?.value?.trim();

  if (existingKey) {
    return {
      key: existingKey,
      shouldSetCookie: false,
    };
  }

  return {
    key: crypto.randomUUID(),
    shouldSetCookie: true,
  };
}

export function applyAnonymousKeyCookie(
  response: NextResponse,
  cookieName: string,
  key: string,
): void {
  response.cookies.set({
    name: cookieName,
    value: key,
    httpOnly: true,
    maxAge: ONE_YEAR_IN_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}
