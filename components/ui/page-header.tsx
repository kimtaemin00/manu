import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: Readonly<PageHeaderProps>) {
  return (
    <section className="relative overflow-hidden rounded-card border border-border-soft bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(255,250,244,0.94)),linear-gradient(90deg,rgba(218,41,28,0.09),transparent)] p-5 shadow-card sm:p-6 lg:p-8">
      <div className="pointer-events-none absolute inset-y-5 left-0 w-1 bg-mu-red" />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          {eyebrow ? (
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mu-red">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-2 text-3xl font-bold leading-tight text-text-primary sm:text-[2.35rem]">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">{description}</p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </section>
  );
}
