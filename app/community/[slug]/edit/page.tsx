import { notFound, redirect } from 'next/navigation';

import { CommunityPostForm } from '@/components/community/community-post-form';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import {
  canManageCommunityResource,
  getCommunityPostBySlug,
  getCurrentCommunityViewer,
} from '@/lib/services/community-service';

export const dynamic = 'force-dynamic';

export default async function CommunityEditPage({
  params,
}: Readonly<{
  params: Promise<{ slug: string }>;
}>) {
  const { slug } = await params;
  const [post, viewer] = await Promise.all([
    getCommunityPostBySlug(slug),
    getCurrentCommunityViewer(),
  ]);

  if (!viewer) {
    redirect(`/auth/sign-in?next=${encodeURIComponent(`/community/${slug}/edit`)}`);
  }

  if (!viewer.profile) {
    redirect(`/profile/setup?next=${encodeURIComponent(`/community/${slug}/edit`)}`);
  }

  if (!post) {
    notFound();
  }

  if (!canManageCommunityResource(post.authorId, viewer)) {
    redirect(`/community/${slug}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <PageHeader
        eyebrow="커뮤니티"
        title="게시글 수정"
        description="기존 링크는 유지한 채 제목과 본문만 업데이트합니다."
      />

      <SectionCard
        title="수정하기"
        description="공유 주소는 바뀌지 않습니다. 내용을 정리한 뒤 저장해 주세요."
      >
        <CommunityPostForm
          mode="edit"
          postId={post.id}
          initialTitle={post.title}
          initialContent={post.content}
        />
      </SectionCard>
    </div>
  );
}
