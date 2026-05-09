import { redirect } from 'next/navigation';

import { SignInForm } from '@/components/auth/sign-in-form';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { sanitizeRedirectPath } from '@/lib/navigation';
import { getCurrentCommunityViewer } from '@/lib/services/community-service';

export const dynamic = 'force-dynamic';

export default async function SignInPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ next?: string; error?: string }>;
}>) {
  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params.next);
  const viewer = await getCurrentCommunityViewer();

  if (viewer?.profile) {
    redirect(nextPath);
  }

  if (viewer && !viewer.profile) {
    redirect(`/profile/setup?next=${encodeURIComponent(nextPath)}`);
  }

  const errorMessage =
    params.error === 'callback'
      ? '로그인 확인 중 오류가 발생했습니다. 다시 시도해 주세요.'
      : params.error === 'session'
        ? '로그인 세션을 확인하지 못했습니다. 다시 시도해 주세요.'
        : null;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageHeader
        eyebrow="커뮤니티"
        title="로그인"
        description="매직링크로 간단하게 로그인하고 팬 커뮤니티 글과 댓글에 참여하세요."
      />

      <SectionCard
        title="이메일로 계속하기"
        description="입력한 이메일 주소로 로그인 링크를 보내드립니다."
      >
        {errorMessage ? (
          <p className="mb-4 rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
            {errorMessage}
          </p>
        ) : null}
        <SignInForm nextPath={nextPath} />
      </SectionCard>
    </div>
  );
}
