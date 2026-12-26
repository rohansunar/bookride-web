"use client";

import Icon, { type IconName } from "@/src/features/operator/components/ui/Icon";
import Toaster from "@/src/features/operator/components/ui/Toaster";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import WayoLogo from "@/src/components/ui/WayoLogo";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";

const navItems: { href: string; label: string; icon: IconName }[] = [
  { href: "/operator/dashboard", label: "Overview", icon: "home" },
  { href: "/operator/bookings", label: "Bookings", icon: "bookings" },
  { href: "/operator/vehicles", label: "Vehicles", icon: "vehicle" },
  { href: "/operator/profile", label: "Profile", icon: "profile" },
];

// The account whose data is in the query cache. Module level so it outlives the shell.
let cacheOwner: string | null = null;

export default function OperatorShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    let active = true;
    // Cached operator data must never outlive the account it was loaded for.
    const applyUser = (next: User | null) => {
      const nextId = next?.id ?? null;
      if (!nextId || (cacheOwner && cacheOwner !== nextId))
        queryClient.removeQueries({ queryKey: ["operator"] });
      cacheOwner = nextId;
      setUser(next);
      setAuthReady(true);
    };
    const initialize = async () => {
      await Promise.resolve();
      try {
        const supabase = getSupabaseBrowserClient();
        void supabase.auth.getSession().then(({ data }) => {
          if (!active) return;
          applyUser(data.session?.user ?? null);
        });
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          applyUser(session?.user ?? null);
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
    void initialize().then((result) => {
      subscription = result;
    });
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [queryClient]);

  useEffect(() => {
    if (authReady && !user && !configError) router.replace("/operator/login");
  }, [authReady, user, configError, router]);

  const signOut = async () => {
    // "local" keeps the same account signed in on the operator's other devices.
    await getSupabaseBrowserClient().auth.signOut({ scope: "local" });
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
      <div
        inert={accessBlocked}
        aria-hidden={accessBlocked}
        className="operator-app min-h-dvh bg-surface lg:grid lg:grid-cols-[250px_minmax(0,1fr)]"
      >
        <aside className="sticky top-0 z-30 border-b border-line bg-white px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:border-b-0 lg:border-r lg:px-5 lg:pb-7 lg:pt-7">
          <div className="flex items-center justify-between gap-3">
            <WayoLogo
              href="/operator/dashboard"
              subtitle="Operator workspace"
              className="min-w-0 px-2"
            />
            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <span className="hidden max-w-32 truncate text-xs font-medium text-muted min-[420px]:block">
                {displayName}
              </span>
              <button
                type="button"
                onClick={() => void signOut()}
                className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-brand transition-colors hover:bg-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <Icon name="logout" />
                Sign out
              </button>
            </div>
          </div>
          <Suspense fallback={<div className="mt-3 h-11 lg:mt-9 lg:h-12" aria-hidden="true" />}>
            <OperatorNavigation />
          </Suspense>
          <div className="hidden lg:absolute lg:inset-x-5 lg:bottom-5 lg:block">
            <div className="mb-3 rounded-xl bg-surface p-3">
              <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-muted hover:bg-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <Icon name="logout" />
              Sign out
            </button>
          </div>
        </aside>

        <div key={user?.id ?? "signed-out"} className="min-w-0">
          {children}
        </div>
        <Toaster />
      </div>

      {accessBlocked && (
        <div className="fixed inset-0 z-50 grid min-h-dvh place-items-center bg-surface px-6 text-sm text-muted">
          {configError ? (
            <div className="w-full max-w-xl">
              <ErrorCard message={configError} />
            </div>
          ) : (
            "Checking operator access…"
          )}
        </div>
      )}
    </>
  );
}

function OperatorNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Operator menu"
      className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:mt-9 lg:flex-col lg:overflow-visible lg:pb-0"
    >
      {navItems.map((item) => {
        const active =
          pathname === item.href ||
          (item.href === "/operator/vehicles" && pathname.startsWith("/operator/trips"));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              active ? "bg-brand-soft text-brand-dark" : "text-muted hover:bg-field"
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid size-6 place-items-center ${active ? "motion-safe:animate-pop" : ""}`}
            >
              <Icon name={item.icon} className="size-5" />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
