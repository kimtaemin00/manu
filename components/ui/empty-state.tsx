interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({
  title,
  description,
}: Readonly<EmptyStateProps>) {
  return (
    <div className="rounded-card border border-dashed border-border-soft bg-app-bg-soft/70 px-5 py-7 text-center">
      <p className="text-sm font-medium text-text-primary">{title}</p>
      {description ? <p className="mt-2 text-sm leading-6 text-text-muted">{description}</p> : null}
    </div>
  );
}
