import { PlayerCard } from '@/components/cards/player-card';
import { DataSourceBadge } from '@/components/ui/data-source-badge';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { groupPlayersByPosition } from '@/lib/format';
import { getSquadWithSource } from '@/lib/services/club-service';

export const dynamic = 'force-dynamic';

const positionSections = [
  { key: 'GK', title: '골키퍼', description: '후방 빌드업과 박스 장악을 책임지는 그룹' },
  { key: 'DF', title: '수비수', description: '센터백과 풀백 라인을 함께 확인합니다.' },
  { key: 'MF', title: '미드필더', description: '중원 밸런스와 전진성을 만드는 선수들' },
  { key: 'FW', title: '공격수', description: '득점과 찬스 창출을 맡는 전방 자원' },
] as const;

export default async function SquadPage() {
  const { data: squad, source, debug } = await getSquadWithSource();
  const grouped = groupPlayersByPosition(squad);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <PageHeader
        eyebrow="스쿼드"
        title="1군 스쿼드"
        description="포지션, 등번호, 출전 가능 상태를 한 화면에서 읽기 좋게 정리했습니다."
        action={<DataSourceBadge label="선수 데이터" source={source} note={debug?.note} />}
      />

      <div className="grid gap-8 xl:grid-cols-2">
        {positionSections.map((section) => {
          const players = grouped[section.key];

          return (
            <SectionCard
              key={section.key}
              title={section.title}
              description={section.description}
              action={
                <span className="rounded-full border border-border-soft bg-app-bg-soft px-3 py-1 text-xs font-semibold text-text-secondary">
                  {players.length}명
                </span>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {players.map((player) => (
                  <PlayerCard key={player.id} player={player} />
                ))}
              </div>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}
