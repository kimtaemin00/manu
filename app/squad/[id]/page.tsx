import { notFound } from 'next/navigation';

import { DataSourceBadge } from '@/components/ui/data-source-badge';
import { SectionCard } from '@/components/ui/section-card';
import { formatPlayerAvailability, formatPositionGroup } from '@/lib/format';
import { getPlayerByIdWithSource } from '@/lib/services/club-service';

export const dynamic = 'force-dynamic';

export default async function PlayerDetailPage({
  params,
}: Readonly<{
  params: Promise<{ id: string }>;
}>) {
  const { id } = await params;
  const { data: player, source, debug } = await getPlayerByIdWithSource(id);

  if (!player) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <SectionCard className="overflow-hidden">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mu-red">
              선수 프로필
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-border-soft bg-app-bg-soft px-3 py-1 text-sm font-semibold text-text-primary">
                #{player.shirtNumber}
              </span>
              <span className="rounded-full border border-mu-red/25 bg-mu-red/10 px-3 py-1 text-sm font-semibold text-mu-red-dark">
                {formatPlayerAvailability(player.availability)}
              </span>
            </div>
            <h1 className="mt-4 text-4xl font-black text-text-primary">
              {player.name}
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              {formatPositionGroup(player.positionGroup)} · {player.positionLabel}
            </p>
            <div className="mt-4">
              <DataSourceBadge label="선수 데이터" source={source} note={debug?.note} />
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="surface-tile rounded-card p-3 text-center">
            <p className="text-xs text-text-muted">등번호</p>
            <p className="mt-2 text-lg font-bold text-text-primary">#{player.shirtNumber}</p>
          </div>
          <div className="surface-tile rounded-card p-3 text-center">
            <p className="text-xs text-text-muted">포지션</p>
            <p className="mt-2 text-sm font-semibold text-text-primary">{player.positionLabel}</p>
          </div>
          <div className="surface-tile rounded-card p-3 text-center">
            <p className="text-xs text-text-muted">국적</p>
            <p className="mt-2 text-sm font-semibold text-text-primary">{player.nationality}</p>
          </div>
          <div className="surface-tile rounded-card p-3 text-center">
            <p className="text-xs text-text-muted">나이</p>
            <p className="mt-2 text-lg font-bold text-text-primary">{player.age}세</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="선수 노트"
        description="현재 역할과 플레이 성향을 짧게 정리했습니다."
      >
        <p className="text-sm leading-7 text-text-secondary">{player.bio}</p>
      </SectionCard>
    </div>
  );
}
