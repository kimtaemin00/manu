import { notFound } from 'next/navigation';

import { CommunityCommentThread } from '@/components/community/community-comment-thread';
import { CommunityPostActions } from '@/components/community/community-post-actions';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { formatPublishedAt } from '@/lib/format';
import {
  canManageCommunityResource,
  getCommunityPostBySlug,
  getCurrentCommunityViewer,
} from '@/lib/services/community-service';

export const dynamic = 'force-dynamic';

export default async function CommunityPostDetailPage({
  params,
}: Readonly<{
  params: Promise<{ slug: string }>;
}>) {
  const { slug } = await params;
  const [post, viewer] = await Promise.all([
    getCommunityPostBySlug(slug),
    getCurrentCommunityViewer(),
  ]);

  if (!post) {
    notFound();
  }

  const paragraphs = post.content.split('\n').filter((paragraph) => paragraph.trim().length > 0);
  const canEdit = canManageCommunityResource(post.authorId, viewer);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        eyebrow="커뮤니티"
        title={post.title}
        description={`${post.author.nickname} · ${formatPublishedAt(post.createdAt)}`}
        action={
          <CommunityPostActions postId={post.id} slug={post.slug} canEdit={canEdit} />
        }
      />

      <SectionCard
        title="게시글"
        description="링크로 공유할 수 있는 팬 커뮤니티 글입니다."
      >
        <div className="space-y-5 text-sm leading-8 text-text-secondary sm:text-base">
          {paragraphs.map((paragraph, index) => (
            <p key={`${post.id}-paragraph-${index}`}>{paragraph}</p>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title={`댓글 ${post.commentCount}개`}
        description="감상과 의견을 이어서 남겨 보세요."
      >
        {post.comments.length === 0 ? (
          <div className="space-y-5">
            <CommunityCommentThread
              postId={post.id}
              postSlug={post.slug}
              comments={post.comments}
              viewer={viewer}
            />
            <EmptyState
              title="첫 댓글을 남겨 보세요."
              description="응원과 의견을 자유롭게 나누는 공간입니다."
            />
          </div>
        ) : (
          <CommunityCommentThread
            postId={post.id}
            postSlug={post.slug}
            comments={post.comments}
            viewer={viewer}
          />
        )}
      </SectionCard>
    </div>
  );
}
