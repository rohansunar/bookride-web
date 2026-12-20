"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

const NAV_ITEMS = [
  { label: "Home", icon: "/icons/nav-home.svg", href: "/" },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white pb-2 pt-[9px]"
    >
      <div className="mx-auto flex max-w-[448px] items-center justify-center px-2">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col items-center justify-center gap-1 px-6 py-1"
            >
              <Image src={item.icon} alt="" width={22} height={22} />
              <span
                className={`text-[11px] font-semibold leading-[14px] tracking-[0.3px] ${
                  active ? "text-brand" : "text-muted"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
