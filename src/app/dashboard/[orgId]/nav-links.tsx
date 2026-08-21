"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
}

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-link ${active ? "nav-link-active" : "nav-link-inactive"}`}
            aria-current={active ? "page" : undefined}
          >
            {/* Hexagon dot icon */}
            <svg width="17" height="17" viewBox="0 0 24 24" className="flex-none">
              <polygon
                points="12,2 21,7 21,17 12,22 3,17 3,7"
                fill={active ? "#E9950C" : "#CFC1AB"}
              />
            </svg>
            <span className="flex-1">{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}
