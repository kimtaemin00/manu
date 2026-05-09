'use client';

import { useMemo, useState } from 'react';

import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { getSupabasePublicConfigError, isSupabasePublicConfigured } from '@/lib/supabase/public';

interface SignInFormProps {
  nextPath: string;
}

export function SignInForm({ nextPath }: Readonly<SignInFormProps>) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const callbackUrl = useMemo(() => {
    if (typeof window === 'undefined') {
      return '';
    }

    const url = new URL('/auth/callback', window.location.origin);
    url.searchParams.set('next', nextPath);
    return url.toString();
  }, [nextPath]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);

    try {
      if (!isSupabasePublicConfigured()) {
        throw new Error(
          getSupabasePublicConfigError() ?? 'Supabase 연결이 준비되지 않았습니다.',
        );
      }

      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: callbackUrl,
        },
      });

      if (error) {
        throw error;
      }

      setNoticeMessage('로그인 링크를 이메일로 보냈습니다. 받은 편지함을 확인해 주세요.');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '로그인 메일을 보내지 못했습니다.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block">
        <span className="text-sm font-medium text-text-secondary">이메일</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="form-field mt-2 w-full rounded-lg px-4 py-3 text-sm outline-none"
          placeholder="you@example.com"
        />
      </label>

      {errorMessage ? (
        <p className="rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
          {errorMessage}
        </p>
      ) : null}

      {noticeMessage ? (
        <p className="rounded-card border border-success-muted/25 bg-success-muted/10 px-4 py-3 text-sm text-emerald-700">
          {noticeMessage}
        </p>
      ) : null}

      {!isSupabasePublicConfigured() ? (
        <p className="rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
          {getSupabasePublicConfigError()}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting || !isSupabasePublicConfigured()}
        className="primary-cta inline-flex rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? '보내는 중' : '매직링크 보내기'}
      </button>
    </form>
  );
}
