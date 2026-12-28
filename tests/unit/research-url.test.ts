import { test, expect } from "vitest";
import { defaults, researchUrl } from "@/lib/research-url";
import { filters } from "@/lib/domain/metrics";

test("server defaults produce bare research paths", () => {
  expect(researchUrl("/", defaults)).toBe("/");
  expect(
    researchUrl("/experiments", {
      ...filters.parse({}),
      project: defaults.project,
    }),
  ).toBe("/experiments");
});
test("shortening keeps non-default filters, repeated values and URL encoding", () => {
  const path = researchUrl("/experiments", {
    ...defaults,
    project: "brentford-fm27-hzu",
    q: "Run 5 & 8",
    status: "sacked",
    tag: ["a", "b"],
  });
  expect(path).toBe(
    "/experiments?project=brentford-fm27-hzu&q=Run+5+%26+8&status=sacked&tag=a&tag=b",
  );
  expect(researchUrl("/", { ...defaults, excluded: "yes" })).toBe(
    "/?excluded=yes",
  );
});
