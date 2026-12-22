import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
};

export default function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-brand">
          {eyebrow}
        </p>
        <h1 className="text-balance text-[22px] font-bold leading-tight tracking-tight text-ink sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm leading-5 text-muted">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
