import Link from 'next/link';

import { formatPlayerAvailability, formatPositionGroup } from '@/lib/format';
import type { Player } from '@/types';

interface PlayerCardProps {
  player: Player;
}

function getAvailabilityStyle(status: Player['availability']) {
  switch (status) {
    case 'available':
      return 'border-success-muted/25 bg-success-muted/10 text-emerald-700';
    case 'doubt':
      return 'border-warning-muted/25 bg-warning-muted/10 text-amber-700';
    case 'injury':
      return 'border-mu-red/30 bg-mu-red/10 text-mu-red-dark';
    default:
      return 'border-border-soft bg-surface-elevated text-text-secondary';
  }
}

export function PlayerCard({
  player,
}: Readonly<PlayerCardProps>) {
  return (
    <Link
      href={`/squad/${player.id}`}
      className="interactive-card group block h-full rounded-card p-4 focus-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-mu-red/25 bg-mu-red/10 text-lg font-bold text-mu-red-dark">
            {player.shirtNumber}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border-soft bg-surface-base/80 px-2 py-0.5 text-[11px] text-text-secondary">
              {formatPositionGroup(player.positionGroup)}
            </span>
            <span className="text-[11px] text-text-muted">#{player.shirtNumber}</span>
            <h3 className="basis-full text-base font-semibold text-text-primary">
              {player.name}
            </h3>
            <p className="basis-full text-sm text-text-secondary">{player.positionLabel}</p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${getAvailabilityStyle(
            player.availability,
          )}`}
        >
          {formatPlayerAvailability(player.availability)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-text-muted">
        <span className="surface-tile rounded-full px-2.5 py-1">{player.nationality}</span>
        <span className="surface-tile rounded-full px-2.5 py-1">{player.age}세</span>
      </div>
    </Link>
  );
}
