import { redirect } from 'next/navigation';

import { ProfileSetupForm } from '@/components/auth/profile-setup-form';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { sanitizeRedirectPath } from '@/lib/navigation';
import { getCurrentCommunityViewer } from '@/lib/services/community-service';

export const dynamic = 'force-dynamic';

export default async function ProfileSetupPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ next?: string }>;
}>) {
  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params.next);
  const viewer = await getCurrentCommunityViewer();

  if (!viewer) {
    redirect(`/auth/sign-in?next=${encodeURIComponent(nextPath)}`);
  }

  if (viewer.profile) {
    redirect(nextPath);
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageHeader
        eyebrow="프로필"
        title="닉네임 설정"
        description="커뮤니티에서 사용할 닉네임을 먼저 정해 주세요."
      />

      <SectionCard
        title="첫 프로필 만들기"
        description="닉네임을 저장하면 바로 글쓰기와 댓글 참여가 가능합니다."
      >
        <ProfileSetupForm nextPath={nextPath} />
      </SectionCard>
    </div>
  );
}
