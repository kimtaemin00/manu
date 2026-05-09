import type { ReactNode } from 'react';

import type { ClubDataSource } from '@/lib/services/club-service';

interface DataSourceBadgeProps {
  label: string;
  source: ClubDataSource;
  note?: string;
  trailing?: ReactNode;
}

export function DataSourceBadge({
  label,
  source,
  note,
  trailing,
}: Readonly<DataSourceBadgeProps>) {
  const isApi = source === 'api-football';

  return (
    <div className="max-w-xs text-left">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
            isApi
              ? 'border-success-muted/25 bg-success-muted/10 text-emerald-700'
              : 'border-warning-muted/25 bg-warning-muted/10 text-amber-700'
          }`}
        >
          {label}: {isApi ? 'API-Football' : 'Mock'}
        </span>
        {trailing}
      </div>
      {note ? <p className="mt-2 text-xs leading-5 text-text-muted">{note}</p> : null}
    </div>
  );
}
