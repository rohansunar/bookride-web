"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";

const navItems = [
  { href: "/operator/dashboard", label: "Overview", icon: "⌂" },
  { href: "/operator/bookings", label: "Bookings", icon: "▦" },
  { href: "/operator/vehicles", label: "Vehicles", icon: "▣" },
];

export default function OperatorShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      await Promise.resolve();
      try {
      const supabase = getSupabaseBrowserClient();
      void supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        setUser(data.session?.user ?? null);
        setAuthReady(true);
      });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        if (!session) queryClient.removeQueries({ queryKey: ["operator"] });
        setUser(session?.user ?? null);
        setAuthReady(true);
      });
      return data.subscription;
      } catch (error) {
        if (!active) return null;
        setConfigError(error instanceof Error ? error.message : "Supabase is not configured.");
        setAuthReady(true);
        return null;
      }
    };
    let subscription: { unsubscribe: () => void } | null = null;
    void initialize().then((result) => { subscription = result; });
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [queryClient]);

  useEffect(() => {
    if (authReady && !user && !configError) router.replace("/operator/login");
  }, [authReady, user, configError, router]);

  const signOut = async () => {
    await getSupabaseBrowserClient().auth.signOut();
    queryClient.removeQueries({ queryKey: ["operator"] });
    router.replace("/operator/login");
  };

  const accessPending = !authReady || !user;
  const accessBlocked = accessPending || Boolean(configError);

  const displayName =
    (typeof user?.user_metadata.full_name === "string" && user.user_metadata.full_name) ||
    user?.email ||
    "Operator";

  return (
    <>
      <div inert={accessBlocked} aria-hidden={accessBlocked} className="min-h-dvh bg-surface lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="border-b border-line bg-white px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:px-5 lg:py-7">
        <Link href="/operator/dashboard" className="flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-xl bg-brand text-lg font-bold text-white">W</span>
          <span><b className="block text-base text-ink">WAYO</b><small className="text-muted">Operator workspace</small></span>
        </Link>
        <Suspense fallback={<div className="mt-6 h-12 lg:mt-9" aria-hidden="true" />}>
          <OperatorNavigation />
        </Suspense>
        <div className="hidden lg:block lg:absolute lg:inset-x-5 lg:bottom-5">
          <div className="mb-3 rounded-xl bg-surface p-3">
            <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
          <button onClick={signOut} className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-muted hover:bg-field">Sign out</button>
        </div>
        </aside>
        <div className="min-w-0">
          <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{displayName}</p><p className="text-xs text-muted">Operator workspace</p></div>
            <button onClick={signOut} className="rounded-lg px-3 py-2 text-sm font-semibold text-brand">Sign out</button>
          </header>
          {children}
        </div>
      </div>
      {accessBlocked && <div className="fixed inset-0 z-50 grid min-h-dvh place-items-center bg-surface px-6 text-sm text-muted">
        {configError ? <div className="w-full max-w-xl"><ErrorCard message={configError} /></div> : "Checking operator access…"}
      </div>}
    </>
  );
}

function OperatorNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Operator menu" className="mt-6 flex gap-2 overflow-x-auto lg:mt-9 lg:flex-col">
      {navItems.map((item) => {
        const active = pathname === item.href || (item.href === "/operator/vehicles" && pathname.startsWith("/operator/trips"));
        return (
          <Link key={item.href} href={item.href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-brand-soft text-brand-dark" : "text-muted hover:bg-field"}`}>
            <span aria-hidden="true" className="grid size-6 place-items-center text-base">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-brand">{eyebrow}</p><h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1><p className="mt-1 text-sm text-muted">{description}</p></div>
      {action}
    </div>
  );
}

export function ErrorCard({ message }: { message: string }) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{message}</div>;
}

export function RetryButton({ onClick }: { onClick: () => void }) {
  return <button type="button" onClick={onClick} className="mt-3 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">Try again</button>;
}
