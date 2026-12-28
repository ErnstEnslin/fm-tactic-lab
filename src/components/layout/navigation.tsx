"use client";

import Link from "next/link";
import { researchUrl } from "@/lib/research-url";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesColumn,
  FlaskConical,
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
    <div className="flex h-11 items-center gap-2.5 text-lg font-bold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <FlaskConical size={22} />
      </span>
      FM Tactic Lab
    </div>
  );
}

/** Drawer links close the sheet on activation. Desktop links stay in the sidebar. */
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
    <nav aria-label="Main" className="mt-8 space-y-1">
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
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium text-muted-foreground hover:bg-muted hover:text-foreground aria-[current]:bg-primary/10 aria-[current]:text-primary"
          >
            <Icon size={18} />
            {label}
            {active && (
              <span className="ml-auto size-1.5 rounded-full bg-primary" />
            )}
          </Link>
        );
        return (
          <div
            key={href}
            className={href === "/login" ? "mt-6 border-t pt-5" : ""}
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
