/**
 * Match a section and its descendants using the pathname without query parameters.
 * The slash boundary keeps /experiments-archive outside /experiments.
 */
export function isActiveRoute(path: string, href: string): boolean {
  return path === href || path.startsWith(href + "/");
}
