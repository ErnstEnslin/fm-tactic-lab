import { expect, test } from "vitest";

import { isActiveRoute } from "@/lib/navigation";

test.each([
  { path: "/", href: "/", expected: true },
  { path: "/experiments", href: "/experiments", expected: true },
  { path: "/experiments/123", href: "/experiments", expected: true },
  { path: "/admin/runs/new", href: "/admin", expected: true },
  { path: "/experiments-archive", href: "/experiments", expected: false },
  { path: "/experiments/123", href: "/compare", expected: false },
  { path: "/experiments", href: "/", expected: false },
])(
  "isActiveRoute($path, $href) returns $expected",
  ({ path, href, expected }) => {
    const result = isActiveRoute(path, href);

    expect(result).toBe(expected);
  },
);
