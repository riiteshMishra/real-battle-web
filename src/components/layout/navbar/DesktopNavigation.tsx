import Link from "next/link";
import { cn } from "@/lib/utils";

export interface NavLink {
  label: string;
  href: string;
}

interface DesktopNavigationProps {
  links: NavLink[];
  pathname: string;
}

export default function DesktopNavigation({
  links,
  pathname,
}: DesktopNavigationProps) {
  return (
    <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
      {links.map((link) => {
        const isCurrent =
          link.href === "/tournaments" || link.href === "/faq"
            ? pathname === link.href
            : false;

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isCurrent ? "page" : undefined}
            data-active={isCurrent}
            className={cn(
              "nav-link group relative rounded-full px-4 py-2 text-[13px] font-medium",
              isCurrent
                ? "bg-brand-soft font-semibold text-brand"
                : "text-muted-foreground hover:bg-elevated hover:text-foreground",
            )}
          >
            {link.label}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-4 bottom-1 h-0.5 origin-left scale-x-0 rounded-full bg-brand-fill transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none",
                isCurrent && "scale-x-100",
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}