/**
 * Numbered pagination for crawlable lists. Every page is a real link
 * (?page=N) so crawlers and "open in new tab" work; a normal click is
 * handled in place. Phones get Previous / "Page 2 of 9" / Next.
 */
import type { MouseEvent } from 'react';
import clsx from 'clsx';

export interface ListPaginationProps {
  /** 1-based page index. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** URL for a page; defaults to the current URL with ?page=N. */
  hrefFor?: (page: number) => string;
  className?: string;
  /** Max numbered links on wide screens (default 5). */
  maxButtons?: number;
}

export function pageHref(page: number): string {
  if (typeof window === 'undefined') return `?page=${page}`;
  const url = new URL(window.location.href);
  if (page <= 1) url.searchParams.delete('page');
  else url.searchParams.set('page', String(page));
  return url.pathname + url.search;
}

export function ListPagination({
  page,
  pageSize,
  total,
  onPageChange,
  hrefFor = pageHref,
  className,
  maxButtons = 5,
}: ListPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  if (total === 0 || totalPages <= 1) return null;
  const pages = pageWindow(safePage, totalPages, maxButtons);

  const go = (p: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onPageChange(p);
  };

  return (
    <nav
      className={clsx('flex items-center justify-between gap-3', className)}
      aria-label="Pagination"
    >
      <PageLink
        label="Previous"
        ariaLabel="Previous page"
        href={hrefFor(safePage - 1)}
        disabled={safePage <= 1}
        onClick={go(safePage - 1)}
      />
      <p className="text-sm tabular-nums text-secondary sm:hidden">
        Page <span className="font-semibold text-main">{safePage}</span> of{' '}
        <span className="font-semibold text-main">{totalPages.toLocaleString()}</span>
      </p>
      <ul className="hidden items-center gap-1.5 sm:flex">
        {(pages[0] ?? 1) > 1 && <Ellipsis />}
        {pages.map((p) => (
          <li key={p}>
            <a
              href={hrefFor(p)}
              onClick={go(p)}
              aria-label={`Page ${p}`}
              aria-current={p === safePage ? 'page' : undefined}
              className={clsx(
                'inline-flex h-11 min-w-[44px] items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors',
                p === safePage ? 'bg-main text-page' : 'text-main hover:bg-surface-muted'
              )}
            >
              {p}
            </a>
          </li>
        ))}
        {(pages[pages.length - 1] ?? 0) < totalPages && <Ellipsis />}
      </ul>
      <PageLink
        label="Next"
        ariaLabel="Next page"
        href={hrefFor(safePage + 1)}
        disabled={safePage >= totalPages}
        onClick={go(safePage + 1)}
      />
    </nav>
  );
}

function pageWindow(page: number, totalPages: number, maxButtons: number): number[] {
  if (totalPages <= maxButtons) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const half = Math.floor(maxButtons / 2);
  let start = Math.max(1, page - half);
  let end = start + maxButtons - 1;
  if (end > totalPages) {
    end = totalPages;
    start = end - maxButtons + 1;
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function Ellipsis() {
  return (
    <li className="px-1 text-sm text-secondary" aria-hidden="true">
      …
    </li>
  );
}

function PageLink({
  label,
  ariaLabel,
  href,
  disabled,
  onClick,
}: {
  label: string;
  ariaLabel: string;
  href: string;
  disabled: boolean;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  if (disabled) {
    return (
      <span className="btn-secondary btn-sm invisible" aria-hidden="true">
        {label}
      </span>
    );
  }
  return (
    <a href={href} onClick={onClick} aria-label={ariaLabel} className="btn-secondary btn-sm">
      {label}
    </a>
  );
}
