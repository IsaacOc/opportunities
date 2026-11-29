import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/Icon';

type StatColor = 'blue' | 'teal' | 'purple' | 'emerald';

const COLOR_MAPS: Record<StatColor, { circle: string; text: string; hover: string }> = {
  blue: {
    circle: 'bg-info-soft text-brand-ink',
    text: 'text-brand-ink',
    hover: 'group-hover:border-brand/40',
  },
  teal: {
    circle: 'bg-brand-soft text-brand-ink',
    text: 'text-brand-ink',
    hover: 'group-hover:border-brand/40',
  },
  purple: {
    circle: 'bg-info-soft text-info-ink',
    text: 'text-info-ink',
    hover: 'group-hover:border-brand/40',
  },
  emerald: {
    circle: 'bg-success-soft text-success-ink',
    text: 'text-success-ink',
    hover: 'group-hover:border-brand/40',
  },
};

export function StatCard({
  icon,
  label,
  value,
  href,
  color = 'blue',
  index = 0,
}: {
  icon: IconName;
  label: string;
  value: number;
  href: string;
  color?: StatColor;
  index?: number;
}) {
  const [prefersReduced, setPrefersReduced] = useState(false);
  const c = COLOR_MAPS[color];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <a
      href={href}
      className={`group block rounded-xl border border-muted bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-muted-strong hover:bg-surface-hover hover:shadow-md ${c.hover}`}
      style={prefersReduced ? undefined : { animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start gap-4">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.circle} transition-transform duration-200 group-hover:scale-110`}
        >
          <Icon name={icon} size={20} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-secondary">{label}</p>
          <p className="mt-0.5 text-3xl font-bold tracking-tight text-main">
            {value.toLocaleString()}
          </p>
        </div>
      </div>
    </a>
  );
}
