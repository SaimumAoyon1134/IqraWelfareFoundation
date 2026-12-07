export function isPathActive(pathname: string, item: { path: string; end?: boolean }): boolean {
  if (item.path === "/" || item.end) return pathname === item.path;
  return pathname === item.path || pathname.startsWith(`${item.path}/`);
}
