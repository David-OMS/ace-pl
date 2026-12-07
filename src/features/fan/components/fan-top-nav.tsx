"use client";

import { usePathname } from "next/navigation";

import { Icon } from "@/ui/icon";
import { SoftNavLink } from "@/ui/soft-nav-link";

import { FAN_NAV_ITEMS, isFanNavActive } from "../nav-items";

/** Desktop navigation inside the header; the bottom tab bar takes over below `lg`. */
export function FanTopNav(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:block" aria-label="Main">
      <ul className="flex items-center gap-1">
        {FAN_NAV_ITEMS.map((item) => {
          const active = isFanNavActive(pathname, item);
          return (
            <li key={item.href}>
              <SoftNavLink
                href={item.href}
                className={`flex min-h-10 items-center gap-2 border-2 px-3 text-sm font-bold ${
                  active
                    ? "border-line bg-accent text-on-accent"
                    : "border-transparent text-muted hover:border-line hover:text-ink"
                }`}
              >
                <Icon icon={item.icon} size="sm" />
                {item.label}
              </SoftNavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
