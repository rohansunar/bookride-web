import type { Metadata } from "next";
import Link from "next/link";
import WayoLogo from "@/src/components/ui/WayoLogo";

export const metadata: Metadata = {
  title: "Page not found | WAYO Intercity",
};

// Rendered for any URL that matches no route, with a 404 status.
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-surface px-4 text-center">
      <WayoLogo size="lg" />
      <div className="flex flex-col gap-2">
        <p className="text-[12px] font-semibold uppercase tracking-[0.3px] text-brand">Error 404</p>
        <h1 className="text-[22px] font-semibold leading-7 text-ink">Page not found</h1>
        <p className="max-w-[320px] text-[14px] font-medium leading-5 text-muted">
          The page you are looking for does not exist or has moved.
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-[14px] font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        Back to Home
      </Link>
    </div>
  );
}
