import { useQuery } from '@tanstack/react-query';
import { listCategories } from '@/api/search';
import type { CategoryEntry } from '@/types/search';
import { KINDS } from '@design/kinds';

/**
 * Live categories for every listing type (GET /api/categories), with how
 * many listings each has. Job fields that have their own page link there;
 * every other category is a filter on its type's list.
 */
export default function CategoryDirectory() {
  const el =
    typeof document !== 'undefined' ? document.getElementById('mount-category-directory') : null;
  const pages = new Set((el?.dataset.pages ?? '').split(',').filter(Boolean));
  const q = useQuery({ queryKey: ['categories'], queryFn: listCategories, staleTime: 10 * 60_000 });

  if (q.isLoading || q.isError || !q.data?.categories.length) return null;

  const byKind = KINDS.map((k) => ({
    meta: k,
    items: q.data.categories
      .map((c) => ({ c, n: countFor(c, k.kind) }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="mt-14 flex flex-col gap-12" data-testid="category-directory">
      {byKind.map(({ meta, items }) => (
        <section key={meta.kind} aria-labelledby={`cat-${meta.kind}`}>
          <h2 id={`cat-${meta.kind}`} className="text-2xl">
            {meta.label} by category
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {items.map(({ c, n }) => (
              <li key={c.key}>
                <a className="chip" href={hrefFor(c, meta.kind, meta.path, pages)}>
                  {c.label || c.key}
                  <span className="text-secondary">{n.toLocaleString()}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function countFor(c: CategoryEntry, kind: string): number {
  if (c.kinds) return c.kinds[kind] ?? 0;
  // Older API: one count, jobs only.
  return kind === 'job' ? c.count : 0;
}

export function hrefFor(c: CategoryEntry, kind: string, path: string, pages: Set<string>): string {
  if (kind === 'job' && pages.has(c.key)) return `/categories/${encodeURIComponent(c.key)}/`;
  return `/${path}/?category=${encodeURIComponent(c.key)}`;
}
