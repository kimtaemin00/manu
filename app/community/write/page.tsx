import { redirect } from 'next/navigation';

import { CommunityPostForm } from '@/components/community/community-post-form';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { getCurrentCommunityViewer } from '@/lib/services/community-service';

export const dynamic = 'force-dynamic';

export default async function CommunityWritePage() {
  const viewer = await getCurrentCommunityViewer();

  if (!viewer) {
    redirect(`/auth/sign-in?next=${encodeURIComponent('/community/write')}`);
  }

  if (!viewer.profile) {
    redirect(`/profile/setup?next=${encodeURIComponent('/community/write')}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <PageHeader
        eyebrow="커뮤니티"
        title="새 글 쓰기"
        description="경기 감상, 선수 의견, 전술 이야기를 자유롭게 남겨 보세요."
      />

      <SectionCard
        title="게시글 작성"
        description="제목과 본문만 입력하면 바로 커뮤니티에 공유됩니다."
      >
        <CommunityPostForm mode="create" />
      </SectionCard>
    </div>
  );
}
