import { expect, test, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Research } from "@/components/analytics/research";
import ErrorState from "@/app/error";

const { order } = vi.hoisted(() => ({ order: vi.fn() }));
// Simulate the public read boundary without taking a shared database offline.
vi.mock("@/lib/supabase/server", () => ({
  publicClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ order }) }) }),
  }),
}));
const load = () =>
  Research({
    query: Promise.resolve({}),
    children: () => {
      throw Error("Unexpected data");
    },
  });
test("empty publication has a recovery link", async () => {
  order.mockResolvedValueOnce({ data: [], error: null });
  const markup = renderToStaticMarkup(await load());
  expect(markup).toContain("No published projects");
  expect(markup).toContain("/methodology");
});
test("a failed query reaches the retry boundary without exposing database errors", async () => {
  order.mockResolvedValueOnce({
    data: null,
    error: { message: "internal failure" },
  });
  await expect(load()).rejects.toThrow("Could not load projects");
  expect(renderToStaticMarkup(<ErrorState retry={() => {}} />)).toContain(
    "Try again",
  );
});
