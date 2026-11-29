// All list state lives in the URL, so every view can be shared, bookmarked
// and reached with Back/Forward.
import type { SearchParams } from '@/types/search';

export const FILTER_KEYS = [
  'country',
  'employment_type',
  'remote_type',
  'seniority',
  'category',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

export interface ListingState {
  q: string;
  /** Free-text "where" (city, region); folded into the query. */
  l: string;
  filters: Partial<Record<FilterKey, string>>;
  sort: NonNullable<SearchParams['sort']>;
  page: number;
}

const SORTS = new Set(['relevance', 'recent', 'closing_soon', 'quality', 'salary_high']);

export function readState(
  search: string,
  fixed: Partial<Record<FilterKey, string>> = {}
): ListingState {
  const p = new URLSearchParams(search);
  const filters: ListingState['filters'] = {};
  for (const k of FILTER_KEYS) {
    const v = fixed[k] ?? p.get(k)?.trim();
    if (v) filters[k] = k === 'country' ? v.toUpperCase() : v;
  }
  const q = p.get('q')?.trim() ?? '';
  const rawSort = p.get('sort') ?? '';
  const sort = (SORTS.has(rawSort) ? rawSort : q ? 'relevance' : 'recent') as ListingState['sort'];
  const n = Number.parseInt(p.get('page') ?? '1', 10);
  return {
    q,
    l: p.get('l')?.trim() ?? '',
    filters,
    sort,
    page: Number.isFinite(n) && n > 0 ? n : 1,
  };
}

/** Query string for a state, leaving out defaults and the page's fixed filters. */
export function writeState(
  s: ListingState,
  fixed: Partial<Record<FilterKey, string>> = {}
): string {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.l) p.set('l', s.l);
  for (const k of FILTER_KEYS) {
    const v = s.filters[k];
    if (v && fixed[k] === undefined) p.set(k, v);
  }
  const defaultSort = s.q ? 'relevance' : 'recent';
  if (s.sort !== defaultSort) p.set('sort', s.sort);
  if (s.page > 1) p.set('page', String(s.page));
  const qs = p.toString();
  return qs ? `?${qs}` : '';
}

export function activeFilterCount(
  s: ListingState,
  fixed: Partial<Record<FilterKey, string>> = {}
): number {
  return FILTER_KEYS.filter((k) => s.filters[k] && fixed[k] === undefined).length;
}
