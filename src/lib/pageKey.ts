const wikipediaHost = /^([a-z0-9-]+)(?:\.m)?\.wikipedia\.org$/i;
export function pageKey(url: URL, canonical?: string | null): string | null {
  const host = wikipediaHost.exec(url.hostname);
  if (!host?.[1] || !["http:", "https:"].includes(url.protocol)) return null;
  const paths = [url.pathname];
  if (canonical) {
    try {
      const target = new URL(canonical, url);
      const targetHost = wikipediaHost.exec(target.hostname);
      if (
        targetHost?.[1]?.toLowerCase() === host[1].toLowerCase() &&
        ["http:", "https:"].includes(target.protocol)
      )
        paths.unshift(target.pathname);
    } catch {
      /* Use the article URL. */
    }
  }
  for (const path of paths) {
    if (!path.startsWith("/wiki/")) continue;
    try {
      const title = decodeURIComponent(path.slice(6)).replaceAll("_", " ");
      if (title) return host[1].toLowerCase() + ":" + title;
    } catch {
      /* Try the next path. */
    }
  }
  return null;
}
