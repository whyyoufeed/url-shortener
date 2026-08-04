import { useEffect, useState } from 'react';
import { fetchStats } from '../api';

/* A small dashboard summarising this app's own store — every figure is
   computed server-side from real data (see GET /api/stats). No invented
   metrics: if nothing's been shortened or clicked yet, it honestly shows
   zeros and a dash. */
export default function StatsStrip({ refreshKey }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => { if (active) setStats(data); })
      .catch(() => { if (active) setStats(null); });
    return () => { active = false; };
  }, [refreshKey]);

  const totalLinks = stats?.totalLinks ?? 0;
  const totalVisits = stats?.totalVisits ?? 0;
  const topLink = stats?.topLink ?? null;

  const cards = [
    { label: totalLinks === 1 ? 'link shortened' : 'links shortened', value: totalLinks },
    { label: totalVisits === 1 ? 'redirect served' : 'redirects served', value: totalVisits },
    {
      label: 'most clicked',
      value: topLink ? `snip/${topLink.code}` : '\u2014',
      sub: topLink ? `${topLink.visits} ${topLink.visits === 1 ? 'visit' : 'visits'}` : 'no clicks yet',
      mono: true,
      small: true,
    },
    { label: 'possible codes', value: '62\u2076', sub: 'per 6-char code' },
  ];

  return (
    <section className="mt-16">
      <div className="mb-4 flex items-baseline justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Dashboard
          </p>
          <h2 className="mt-1 font-display text-[22px] font-bold tracking-tight text-ink">
            Your links at a glance
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
          live
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-4 shadow-[0_8px_20px_rgba(22,35,26,0.04)]"
          >
            <div
              className={`font-display font-bold text-primary ${
                card.small ? 'font-mono text-[15px] leading-tight' : 'text-[30px] leading-none'
              }`}
            >
              {card.value}
            </div>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
              {card.label}
            </div>
            {card.sub && (
              <div className="mt-0.5 text-[11px] text-ink-soft">{card.sub}</div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
