import Link from 'next/link';

import { CommunityPostCard } from '@/components/community/community-post-card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { getCommunityPosts, getCurrentCommunityViewer } from '@/lib/services/community-service';

export const dynamic = 'force-dynamic';

function getWriteHref(viewer: Awaited<ReturnType<typeof getCurrentCommunityViewer>>) {
  const nextPath = '/community/write';

  if (!viewer) {
    return `/auth/sign-in?next=${encodeURIComponent(nextPath)}`;
  }

  if (!viewer.profile) {
    return `/profile/setup?next=${encodeURIComponent(nextPath)}`;
  }

  return nextPath;
}

function getWriteLabel(viewer: Awaited<ReturnType<typeof getCurrentCommunityViewer>>) {
  if (!viewer) {
    return '로그인 후 작성';
  }

  if (!viewer.profile) {
    return '닉네임 설정 후 작성';
  }

  return '글쓰기';
}

export default async function CommunityPage() {
  const [posts, viewer] = await Promise.all([
    getCommunityPosts(),
    getCurrentCommunityViewer(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <PageHeader
        eyebrow="커뮤니티"
        title="팬 커뮤니티"
        description="경기 감상, 선수 이야기, 전술 의견을 한국어로 편하게 나누는 공간입니다."
        action={
          <Link
            href={getWriteHref(viewer)}
            className="primary-cta inline-flex rounded-full px-4 py-2 text-sm font-semibold"
          >
            {getWriteLabel(viewer)}
          </Link>
        }
      />

      <SectionCard
        title="최신 글"
        description="가장 최근에 올라온 팬 글을 시간순으로 보여드립니다."
      >
        {posts.length === 0 ? (
          <EmptyState
            title="아직 등록된 글이 없습니다."
            description="첫 글을 남기고 커뮤니티 대화를 시작해 보세요."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {posts.map((post) => (
              <CommunityPostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
