import { Button } from '@/components/ui/Button';

/**
 * Free-tier preview of the matches beyond the free shortlist. It renders
 * placeholder shapes only: the locked jobs' titles and employers are never
 * put in the page, so nothing readable sits under the blur.
 */
export function LockedMatches({
  count,
  moreBeyond = 0,
  onUpgrade,
}: {
  count: number;
  /** Matches past the locked preview (shown as "N+", never drawn). */
  moreBeyond?: number;
  onUpgrade?: () => void;
}) {
  if (count <= 0) return null;
  const label = `${count}${moreBeyond > 0 ? '+' : ''}`;
  const one = count === 1 && moreBeyond === 0;
  return (
    <section
      aria-labelledby="locked-matches-h"
      data-testid="locked-matches"
      className="relative overflow-hidden rounded-xl border border-muted bg-surface"
    >
      <ul aria-hidden="true" className="select-none blur-[3px]">
        {Array.from({ length: count }, (_, i) => (
          <li
            key={i}
            data-testid="locked-match"
            className="flex items-center gap-4 border-b border-muted px-4 py-5 last:border-b-0 sm:px-5"
          >
            <span className="h-11 w-11 shrink-0 rounded-leaf-sm bg-surface-muted" />
            <span className="flex flex-1 flex-col gap-2">
              <span
                className="h-3.5 rounded-full bg-muted-strong/60"
                style={{ width: `${70 - (i % 3) * 12}%` }}
              />
              <span className="h-3 w-2/5 rounded-full bg-surface-hover" />
            </span>
            <span className="hidden h-6 w-14 rounded-full bg-brand-soft sm:block" />
          </li>
        ))}
      </ul>
      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-b from-surface/20 to-surface/70 p-4 sm:items-center">
        <div className="max-w-sm rounded-xl bg-surface px-5 py-5 text-center shadow-pop">
          <h3 id="locked-matches-h" className="text-xl font-bold">
            {label} more {one ? 'match fits' : 'matches fit'} your profile
          </h3>
          <p className="mt-2 text-sm text-secondary">
            Upgrade to see every match, get alerts the day they land, and apply in one tap.
          </p>
          {onUpgrade ? (
            <Button className="mt-4" onClick={onUpgrade}>
              See plans
            </Button>
          ) : (
            <Button as="a" href="/pricing/" className="mt-4">
              See plans
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
