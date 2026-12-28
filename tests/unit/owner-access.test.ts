import { beforeEach, expect, test, vi } from "vitest";
import { requireAdmin } from "@/lib/auth/require-admin";
import { GET } from "@/app/api/owner/route";

const { getUser, eq, maybeSingle, from } = vi.hoisted(() => ({
  getUser: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  from: vi.fn(),
}));

vi.mock("@/lib/supabase/config", () => ({ supabaseConfig: () => ({}) }));
vi.mock("@/lib/supabase/server", () => ({
  sessionClient: async () => ({ auth: { getUser }, from }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw Error(path);
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: "member" } }, error: null });
  from.mockReturnValue({ select: () => ({ eq }) });
  eq.mockReturnValue({ maybeSingle });
});

test("an unverified identity cannot reach the membership lookup", async () => {
  getUser.mockResolvedValue({ data: { user: null }, error: Error("expired") });
  await expect(requireAdmin()).rejects.toThrow(/^\/login$/);
  expect(from).not.toHaveBeenCalled();
});

test("a signed-in user without an allowlist row has no owner access", async () => {
  maybeSingle.mockResolvedValue({ data: null, error: null });
  await expect(requireAdmin()).rejects.toThrow("/login?denied=1");
  expect(from).toHaveBeenCalledWith("admin_users");
  expect(eq).toHaveBeenCalledWith("user_id", "member");
  expect(await (await GET()).json()).toEqual({ owner: false });
});

test("a failed membership query cannot grant access", async () => {
  maybeSingle.mockResolvedValue({ data: null, error: Error("offline") });
  await expect(requireAdmin()).rejects.toThrow("Could not verify access");
});

test("only the owner boolean is returned to the uncached navigation", async () => {
  maybeSingle.mockResolvedValue({ data: { user_id: "member" }, error: null });
  await expect(requireAdmin()).resolves.toMatchObject({ from });
  const response = await GET();
  expect(response.headers.get("cache-control")).toContain("private, no-store");
  expect(await response.json()).toEqual({ owner: true });
});
