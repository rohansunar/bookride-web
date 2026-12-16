"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

const NAV_ITEMS = [
  { label: "Home", icon: "/icons/nav-home.svg", href: "/", implemented: true },
  { label: "Bookings", icon: "/icons/nav-bookings.svg", href: "/bookings", implemented: true },
  { label: "Boarding", icon: "/icons/nav-boarding.svg", href: null, implemented: false },
  { label: "Profile", icon: "/icons/nav-profile.svg", href: null, implemented: false },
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
            item.href !== null &&
            (pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`)));
          const content = (
            <>
              <Image src={item.icon} alt="" width={22} height={22} />
              <span
                className={`text-[11px] font-semibold leading-[14px] tracking-[0.3px] ${
                  active ? "text-brand" : "text-muted"
                }`}
              >
                {item.label}
              </span>
            </>
          );
          const className =
            "flex flex-1 flex-col items-center justify-center gap-1 py-1";

          if (item.implemented && item.href) {
            return (
              <Link key={item.label} href={item.href} className={className}>
                {content}
              </Link>
            );
          }
          return (
            <span
              key={item.label}
              aria-disabled="true"
              title="Coming soon"
              className={`${className} cursor-not-allowed opacity-50`}
            >
              {content}
            </span>
          );
        })}
      </div>
    </nav>
  );
}
