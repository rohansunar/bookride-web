import type { ReactNode } from "react";
import WayoLogo from "@/src/components/ui/WayoLogo";

type AuthLayoutProps = {
  badge?: string;
  eyebrow: string;
  title: string;
  description: string;
  heroTitle: string;
  heroDescription: string;
  children: ReactNode;
};

export default function AuthLayout({
  badge,
  eyebrow,
  title,
  description,
  heroTitle,
  heroDescription,
  children,
}: AuthLayoutProps) {
  return (
    <main className="min-h-dvh overflow-x-hidden bg-surface lg:grid lg:grid-cols-2 lg:bg-white">
      <aside className="hidden min-h-dvh flex-col justify-between bg-brand px-16 py-12 text-white lg:flex">
        <WayoLogo href="/" tone="inverted" size="lg" />
        <div className="max-w-lg py-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-white/70">
            {eyebrow}
          </p>
          <h2 className="text-balance text-4xl font-bold leading-tight xl:text-5xl">
            {heroTitle}
          </h2>
          <p className="mt-4 max-w-md text-base leading-6 text-white/80">
            {heroDescription}
          </p>
        </div>
        <p className="text-xs text-white/60">
          Secure access for approved WAYO operators
        </p>
      </aside>

      <section className="flex min-h-dvh flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8 lg:items-center lg:justify-center lg:px-12 lg:py-12">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col lg:flex-none">
          <div className="flex items-center justify-between gap-3 py-2 lg:hidden">
            <WayoLogo href="/" />
            {badge && (
              <span className="shrink-0 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold uppercase leading-4 tracking-[0.12em] text-brand">
                {badge}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-center py-5 sm:py-6 lg:py-0">
            <div className="rounded-3xl border border-line/80 bg-white p-5 shadow-card sm:p-7 lg:border-0 lg:p-0 lg:shadow-none">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
                  {eyebrow}
                </p>
                <h1 className="mt-2 text-balance text-2xl font-bold leading-tight tracking-[-0.3px] text-ink sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
              </div>
              {children}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
