"use client";

import Link from "next/link";
import { researchUrl } from "@/lib/research-url";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesColumn,
  Info,
  LayoutDashboard,
  LogIn,
  Menu,
  ShieldCheck,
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
] as const;

export function Brand() {
  return (
    <div className="ml-1 -skew-x-12 whitespace-nowrap font-display text-2xl uppercase text-paper sm:text-4xl">
      FM Tactic Lab
    </div>
  );
}

export function Navigation() {
  const path = usePathname();
  const [owner, setOwner] = useState<boolean | null>(null);
  useEffect(() => {
    let request: AbortController | undefined;
    async function refresh() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch("/api/owner", {
          cache: "no-store",
          signal: controller.signal,
        });
        const verified = response.ok && (await response.json()).owner === true;
        if (!controller.signal.aborted) setOwner(verified);
      } catch {
        if (!controller.signal.aborted) setOwner(false);
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      request?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [path]);
  return (
    <>
      <div className="hidden grow xl:block">
        <Suspense>
          <Links drawer={false} owner={owner} />
        </Suspense>
      </div>
      <div className="xl:hidden">
        <Drawer owner={owner} />
      </div>
    </>
  );
}
function Links({ drawer, owner }: { drawer: boolean; owner: boolean | null }) {
  const project = useSearchParams().get("project");
  // Derive selection from the router so Back and Forward also update the highlight.
  const path = usePathname();
  // Hide the previous session's link while a sign-in or sign-out is resolving.
  const pending =
    owner === null ||
    (isActiveRoute(path, "/admin") && !owner) ||
    (path === "/login" && owner);
  const account = owner
    ? { href: "/admin", label: "Admin", icon: ShieldCheck }
    : { href: "/login", label: "Owner sign in", icon: LogIn };
  return (
    <nav
      aria-label="Main"
      className={
        drawer
          ? "mt-8 space-y-1"
          : "flex items-center justify-between text-base"
      }
    >
      {[...links, account].map(({ href, label, icon: Icon }) => {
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
            hidden={href === account.href && pending}
            className={
              href === account.href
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

function Drawer({ owner }: { owner: boolean | null }) {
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
        <Suspense>
          <Links drawer owner={owner} />
        </Suspense>
      </SheetContent>
    </Sheet>
  );
}
