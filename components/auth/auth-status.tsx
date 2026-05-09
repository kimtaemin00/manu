'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { isSupabasePublicConfigured } from '@/lib/supabase/public';

interface AuthStatusState {
  isLoading: boolean;
  userId: string | null;
  nickname: string | null;
}

export function AuthStatus() {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<AuthStatusState>({
    isLoading: true,
    userId: null,
    nickname: null,
  });
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [nextPath, setNextPath] = useState(pathname || '/');

  useEffect(() => {
    async function loadViewer() {
      if (!isSupabasePublicConfigured()) {
        setState({
          isLoading: false,
          userId: null,
          nickname: null,
        });
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setState({
          isLoading: false,
          userId: null,
          nickname: null,
        });
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('nickname')
        .eq('id', user.id)
        .maybeSingle();

      setState({
        isLoading: false,
        userId: user.id,
        nickname: profile?.nickname ?? null,
      });
    }

    void loadViewer();

    if (!isSupabasePublicConfigured()) {
      return;
    }

    const supabase = createSupabaseBrowserClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void loadViewer();
      router.refresh();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setNextPath(pathname || '/');
      return;
    }

    setNextPath(`${window.location.pathname}${window.location.search}`);
  }, [pathname]);

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (state.isLoading) {
    return (
      <div className="h-10 w-32 animate-pulse rounded-full border border-border-soft bg-white/80" />
    );
  }

  if (!state.userId) {
    return (
      <Link
        href={`/auth/sign-in?next=${encodeURIComponent(nextPath)}`}
        className="secondary-action inline-flex rounded-full px-4 py-2 text-sm font-semibold"
      >
        로그인
      </Link>
    );
  }

  const profileHref = `/profile/setup?next=${encodeURIComponent(nextPath)}`;

  return (
    <div className="flex items-center gap-2">
      <Link
        href={profileHref}
        className="secondary-action inline-flex rounded-full px-4 py-2 text-sm font-semibold"
      >
        {state.nickname ?? '닉네임 설정'}
      </Link>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        disabled={isSigningOut}
        className="inline-flex rounded-full border border-border-soft px-4 py-2 text-sm font-semibold text-text-muted hover:border-mu-red/25 hover:bg-white/80 hover:text-mu-red-dark disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSigningOut ? '로그아웃 중' : '로그아웃'}
      </button>
    </div>
  );
}
