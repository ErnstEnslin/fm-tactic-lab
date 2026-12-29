import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";
import { Research } from "@/components/analytics/research";
import { publishedDataset, publishedProjects } from "@/lib/data/projects";
import { defaults } from "@/lib/research-url";

vi.mock("@/lib/data/projects", () => ({
  publishedProjects: vi.fn(),
  publishedDataset: vi.fn(),
}));

const staging = {
  id: "test",
  slug: "a-test",
  title: "Test baseline",
  club: "Test FC",
  game_version: "FM27",
  season: null,
  league: null,
  methodology: null,
  provenance: "synthetic",
} as const;
const original = {
  ...staging,
  slug: defaults.project,
  provenance: "historical",
} as const;
const other = { ...original, slug: "another-study" };

function load(params: Record<string, string | string[]> = {}) {
  return Research({ query: Promise.resolve(params), children: () => null });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(publishedProjects).mockResolvedValue([staging]);
  vi.mocked(publishedDataset).mockImplementation(async (slug) => ({
    project: { ...staging, slug },
    configurations: [],
    runs: [],
  }));
});

test.each([
  { projects: [staging], expected: staging },
  { projects: [staging, other], expected: other },
  { projects: [staging, other, original], expected: original },
])("a bare URL selects $expected.slug", async ({ projects, expected }) => {
  vi.mocked(publishedProjects).mockResolvedValue(projects);
  await load();
  expect(publishedDataset).toHaveBeenCalledWith(expected.slug);
});

test("an explicit published project overrides the default", async () => {
  vi.mocked(publishedProjects).mockResolvedValue([staging, original]);
  await load({ project: staging.slug });
  expect(publishedDataset).toHaveBeenCalledWith(staging.slug);
});

test.each([
  { project: defaults.project },
  { project: "unknown" },
  { project: "" },
  { project: ["a-test", "unknown"] },
])("an unavailable project $project keeps the recovery link", async ({ project }) => {
  const html = renderToStaticMarkup(await load({ project, metric: "points" }));
  expect(html).toContain("Project unavailable");
  expect(html).toContain('href="/?project=a-test"');
  expect(publishedDataset).not.toHaveBeenCalled();
});

test("no published projects keeps the empty state", async () => {
  vi.mocked(publishedProjects).mockResolvedValue([]);
  expect(renderToStaticMarkup(await load())).toContain("No published projects");
  expect(publishedDataset).not.toHaveBeenCalled();
});
