// Public detail URL for a listing: /<kind path>/<slug>/ (jobs at /jobs/,
// scholarships at /scholarships/, …). Every kind in data/kinds.json has a
// list and a detail page, so every kind is linked.
import { KINDS, kindMeta } from '@design/kinds';

/** Kinds whose detail pages are linked on the public site. */
export const LINKED_KINDS: ReadonlySet<string> = new Set(KINDS.map((k) => k.kind));

export interface KindRoute {
  kind: ListingKind;
  /** URL segment for list and detail pages: /<prefix>/ and /<prefix>/<slug>/. */
  prefix: string;
  /** Plural label for headings and breadcrumbs. */
  plural: string;
  /** Singular label. */
  singular: string;
}

/** `/jobs/<slug>/` for a job, `/tenders/<slug>/` for a tender; undefined for an unknown kind or missing slug. */
export function opportunityHref(
  kind: string | null | undefined,
  slug: string | null | undefined
): string | undefined {
  if (!slug || !isLinkedKind(kind)) return undefined;
  return `/${kindMeta(kind).path}/${encodeURIComponent(slug)}/`;
}
