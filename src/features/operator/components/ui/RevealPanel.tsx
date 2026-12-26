"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Brings a form opened by a button into view. Raise `request` on every click so
 * that pressing the button again, with the form already open, still responds.
 * The form stays mounted, so typed input is kept.
 */
export default function RevealPanel({
  request,
  children,
}: {
  request: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    if (!still)
      panel.animate(
        [
          { boxShadow: "0 0 0 4px rgb(11 123 113 / 0.5)" },
          { boxShadow: "0 0 0 4px rgb(11 123 113 / 0)" },
        ],
        { duration: 1100, easing: "ease-out" },
      );
  }, [request]);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="scroll-mt-36 rounded-2xl outline-none motion-safe:animate-rise lg:scroll-mt-6"
    >
      {children}
    </div>
  );
}
