export const defaults = {
  project: "brentford-fm27",
  checkpoint: "final",
  metric: "points",
  sort: "number",
  order: "desc",
  q: "",
  status: "",
} as const;

type Params = Record<string, string | string[] | undefined>;

export function isDefault([key, value]: [string, Params[string]]) {
  return (
    Object.hasOwn(defaults, key) &&
    defaults[key as keyof typeof defaults] === value
  );
}

/** Preserve unrelated and repeated parameters when shortening a bookmarked URL. */
export function researchUrl(path: string, params: Params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || isDefault([key, value])) continue;
    for (const item of Array.isArray(value) ? value : [value])
      query.append(key, item);
  }
  return query.size ? path + "?" + query : path;
}
