"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useTransition } from "react";
import type { Filters } from "@/lib/domain/metrics";
import { researchUrl } from "@/lib/research-url";

/** Read all controls together so a second change needn't wait for the first response. */
export function LiveFilters({
  children,
  slug,
  filters,
}: {
  children: React.ReactNode;
  slug: string;
  filters: Filters;
}) {
  const router = useRouter();
  const path = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [pending, startTransition] = useTransition();

  function cancelSearch() {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  }
  useLayoutEffect(() => {
    // A queued search must not navigate back after a sidebar or detail link.
    function onLink(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("a"))
        cancelSearch();
    }
    document.addEventListener("click", onLink, true);
    window.addEventListener("popstate", cancelSearch);
    return () => {
      document.removeEventListener("click", onLink, true);
      window.removeEventListener("popstate", cancelSearch);
      cancelSearch();
    };
  }, []);

  // Restore validated values on history navigation without remounting focused fields.
  // An earlier response must leave a newer search draft alone.
  useLayoutEffect(() => {
    const values: Record<string, string | undefined> = {
      ...filters,
      project: slug,
    };
    for (const field of Array.from(form.current!.elements)) {
      if (
        !(
          field instanceof HTMLInputElement ||
          field instanceof HTMLSelectElement
        )
      )
        continue;
      const value = field.dataset.selection ?? values[field.name] ?? "";
      // Preserve a trailing space while typing a multi-word configuration name.
      if (
        field.name === "q" &&
        (timer.current !== undefined || field.value.trim() === value)
      )
        continue;
      if (field instanceof HTMLInputElement && field.type === "checkbox")
        field.checked = value === field.value;
      else if (field.value !== value) field.value = value;
    }
  }, [slug, filters]);

  function update(search = false) {
    cancelSearch();
    const params: Record<string, string> = {};
    new FormData(form.current!).forEach((value, name) => {
      if (typeof value === "string" && value.trim())
        params[name] = value.trim();
    });
    // Configuration slugs and defaults belong to the current project.
    for (const field of form.current!.querySelectorAll<HTMLSelectElement>(
      "select[data-selection]",
    )) {
      if (params.project !== slug || field.value === field.dataset.initial)
        delete params[field.name];
    }
    const url = researchUrl(path, params);
    startTransition(() => {
      if (search) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    });
  }
  return (
    <form
      ref={form}
      className="research"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        update();
      }}
      onChange={(event) => {
        cancelSearch();
        if (
          event.target instanceof HTMLInputElement &&
          event.target.name === "q"
        ) {
          timer.current = window.setTimeout(() => update(true), 300);
        } else update();
      }}
    >
      {children}
      <noscript>
        <button className="rounded-lg bg-primary px-4 py-3 text-primary-foreground">
          Update results
        </button>
      </noscript>
      <div role="status" className="fixed right-4 top-16 z-20 m-0">
        {pending && (
          <span className="rounded-lg border bg-card px-3 py-2 text-sm shadow-sm">
            Updating results…
          </span>
        )}
      </div>
    </form>
  );
}
