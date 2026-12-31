/** The page address with anything personal removed. Only the name of a campaign link is kept. */
export function cleanUrl(url: string): string {
  const u = new URL(url), from = u.searchParams.get("utm_source");
  const path = u.pathname.replace(/^\/app\/c\/[^/]+/, "/app/c/saved");
  return u.origin + path + (from && /^[a-z0-9_-]{1,30}$/i.test(from) ? `?utm_source=${from}` : "");
}
