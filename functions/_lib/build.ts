// Edge-cache key helpers for server-rendered HTML.

/**
 * Build identity of a shell page, part of every edge-cache key for rendered
 * HTML: a hash of the whole shell, so any deploy that changes the app bundle
 * (hashed main-*.js), the stylesheet (main.css?v=<content hash>, see
 * head.html) or the template itself never reuses cached HTML.
 */
export function buildId(shellHtml: string): string {
  // FNV-1a, 32-bit: fast, dependency-free, plenty for a cache key.
  let h = 0x811c9dc5;
  for (let i = 0; i < shellHtml.length; i++) {
    h ^= shellHtml.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Query params the list islands read (JobList: cursor/page; CategoryPage: kind). */
export const ISLAND_PARAMS = ['cursor', 'page', 'kind'] as const;

/** The page's query string reduced to ISLAND_PARAMS, in a fixed order. */
export function islandSearch(url: URL): string {
  const kept = new URLSearchParams();
  for (const k of ISLAND_PARAMS) {
    const v = url.searchParams.get(k);
    if (v) kept.set(k, v);
  }
  const q = kept.toString();
  return q ? `?${q}` : '';
}


/**
 * A Link header that preloads the shell's stylesheet (the versioned
 * /css/main.css). Sent with server-rendered HTML so the browser, and
 * Cloudflare's Early Hints, start the one render-blocking request before
 * the body is parsed. '' when the shell has no stylesheet link.
 */
export function stylesheetPreload(shellHtml: string): string {
  const m = shellHtml.match(/<link\b[^>]*\brel="?stylesheet"?[^>]*\bhref="?([^"\s>]+)"?/);
  const href = m?.[1];
  return href && href.startsWith('/') ? `<${href}>; rel=preload; as=style` : '';
}
