import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
}: Readonly<SectionCardProps>) {
  return (
    <section className={`card-surface ${className ?? ''}`.trim()}>
      {(title || description || action) && (
        <div className="mb-6 flex flex-col gap-3 border-b border-border-soft/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title ? <h2 className="text-xl font-bold text-text-primary">{title}</h2> : null}
            {description ? (
              <p className="mt-1 text-sm leading-6 text-text-secondary">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}
