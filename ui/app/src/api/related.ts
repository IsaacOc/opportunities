import type { SearchResult } from '@/types/search';
import { jobsApiGet } from './client';

/**
 * GET /api/opportunities/{slug}/related. Newer APIs answer two lists:
 * `similar` (embedding neighbours above a quality floor) and `same_company`.
 * Older ones answer a single `results` list, read as `similar`.
 */
export type RelatedResponse = {
  source_slug: string;
  count?: number;
  similar?: SearchResult[];
  same_company?: SearchResult[];
  /** Pre-split APIs: one similar list. */
  results?: SearchResult[];
};

export interface Related {
  similar: SearchResult[];
  sameCompany: SearchResult[];
}

const NONE: Related = { similar: [], sameCompany: [] };

/** The rails are below the fold: give up after this long rather than spin. */
export const RELATED_TIMEOUT_MS = 6000;

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

/** "AT&amp;T" -> "AT&T": some sources send HTML-escaped names and titles. */
export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n =
        code[1] === 'x' || code[1] === 'X'
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

function clean(r: SearchResult): SearchResult {
  const out = { ...r };
  if (typeof out.title === 'string') out.title = decodeEntities(out.title);
  if (typeof out.company === 'string') out.company = decodeEntities(out.company);
  if (typeof out.issuing_entity === 'string')
    out.issuing_entity = decodeEntities(out.issuing_entity);
  return out;
}

/** Aborts when the caller does (react-query cancels on unmount) or after the timeout. */
function withTimeout(outer?: AbortSignal): { signal: AbortSignal; done: () => void } {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), RELATED_TIMEOUT_MS);
  const onAbort = () => ctrl.abort();
  outer?.addEventListener('abort', onAbort, { once: true });
  return {
    signal: ctrl.signal,
    done: () => {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onAbort);
    },
  };
}

/** Both lists, each without the page's own listing; a job in both stays in "same company". */
export function splitRelated(data: RelatedResponse | null | undefined, slug: string): Related {
  if (!data) return NONE;
  const list = (v: unknown) => (Array.isArray(v) ? (v as SearchResult[]) : []);
  const sameCompany = list(data.same_company)
    .filter((r) => r?.slug && r.slug !== slug)
    .map(clean);
  const taken = new Set(sameCompany.map((r) => r.slug));
  const similar = list(data.similar ?? data.results)
    .filter((r) => r?.slug && r.slug !== slug && !taken.has(r.slug))
    .map(clean);
  return { similar, sameCompany };
}

/**
 * Related listings from the discovery API origin (site-params apiURL), not
 * the site origin: the site has no /opportunities/api/* route. One request
 * for both lists, abandoned after RELATED_TIMEOUT_MS; the rails are
 * decorative, so any failure (or the timeout) renders nothing.
 */
export async function fetchRelated(
  slug: string,
  limit = 8,
  signal?: AbortSignal
): Promise<Related> {
  const t = withTimeout(signal);
  try {
    const data = await jobsApiGet<RelatedResponse>(
      `/api/opportunities/${encodeURIComponent(slug)}/related`,
      { limit },
      { signal: t.signal }
    );
    return splitRelated(data, slug);
  } catch {
    return NONE;
  } finally {
    t.done();
  }
}
