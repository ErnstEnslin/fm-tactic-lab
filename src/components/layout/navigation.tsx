"use client";

import Link from "next/link";
import { researchUrl } from "@/lib/research-url";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesColumn,
  Info,
  LayoutDashboard,
  LogIn,
  Menu,
  TestTubes,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { isActiveRoute } from "@/lib/navigation";

const links = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/experiments", label: "Experiments", icon: TestTubes },
  { href: "/compare", label: "Compare", icon: ChartNoAxesColumn },
  { href: "/methodology", label: "Methodology", icon: BookOpen },
  { href: "/about", label: "About", icon: Info },
  { href: "/login", label: "Owner sign in", icon: LogIn },
] as const;

export function Brand() {
  return (
    <div className="ml-1 -skew-x-12 whitespace-nowrap font-display text-2xl uppercase text-paper sm:text-4xl">
      FM Tactic Lab
    </div>
  );
}

/** Drawer links close the sheet on activation. The masthead stays in place. */
export function Navigation({ drawer = false }: { drawer?: boolean }) {
  return (
    <Suspense>
      <Links drawer={drawer} />
    </Suspense>
  );
}
function Links({ drawer }: { drawer: boolean }) {
  const project = useSearchParams().get("project");
  // Derive selection from the router so Back and Forward also update the highlight.
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className={
        drawer
          ? "mt-8 space-y-1"
          : "flex items-center justify-between text-base"
      }
    >
      {links.map(({ href, label, icon: Icon }) => {
        const active = isActiveRoute(path, href);
        const link = (
          <Link
            href={
              project && href !== "/login"
                ? researchUrl(href, { project })
                : href
            }
            aria-current={active ? "page" : undefined}
            className="flex min-h-11 items-center gap-3 px-4 font-semibold hover:bg-muted aria-[current]:bg-primary aria-[current]:text-primary-foreground"
          >
            {drawer && <Icon size={18} />}
            {label}
          </Link>
        );
        return (
          <div
            key={href}
            className={
              href === "/login"
                ? drawer
                  ? "mt-6 border-t pt-5"
                  : "border-l pl-6"
                : ""
            }
          >
            {drawer ? <SheetClose asChild>{link}</SheetClose> : link}
          </div>
        );
      })}
    </nav>
  );
}

export function Drawer() {
  return (
    <Sheet>
      <SheetTrigger
        aria-label="Open menu"
        className="grid size-11 place-items-center rounded-lg hover:bg-muted"
      >
        <Menu />
      </SheetTrigger>
      <SheetContent>
        <Brand />
        <Navigation drawer />
      </SheetContent>
    </Sheet>
  );
}
