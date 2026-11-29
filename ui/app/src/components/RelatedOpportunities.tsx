/** Similar listings under a detail page, in the same row style as every list. */
import { useQuery } from '@tanstack/react-query';
import { fetchRelated } from '@/api/related';
import type { OpportunitySnapshot } from '@/types/snapshot';
import { JobRow } from '@/components/JobRow';
import { SkeletonRows } from '@/components/ui/States';
import { opportunityHref } from '@/utils/opportunityHref';
import { kindMeta } from '@design/kinds';

export function RelatedOpportunities({
  snap,
  limit = 6,
}: {
  snap: OpportunitySnapshot;
  limit?: number;
}) {
  const q = useQuery({
    queryKey: ['related', snap.slug, limit],
    queryFn: () => fetchRelated(snap.slug, limit),
    staleTime: 5 * 60_000,
    enabled: !!snap.slug,
  });
  const meta = kindMeta(snap.kind);
  const heading = `Similar ${meta.label.toLowerCase()}`;
  const items = (q.data ?? []).filter((r) => opportunityHref(r.kind, r.slug)).slice(0, limit);

  if (q.isLoading) {
    return (
      <section className="mt-16 border-t border-muted pt-10" aria-label={heading}>
        <h2 className="text-2xl">{heading}</h2>
        <SkeletonRows count={3} label={`Loading ${heading.toLowerCase()}`} />
      </section>
    );
  }
  if (!items.length) return null;
  return (
    <section className="mt-16 border-t border-muted pt-10" aria-labelledby="related-heading">
      <h2 id="related-heading" className="text-2xl">
        {heading}
      </h2>
      <ul className="mt-2">
        {items.map((r) => (
          <JobRow key={r.slug} result={r} showKind={r.kind !== snap.kind} />
        ))}
      </ul>
    </section>
  );
}
