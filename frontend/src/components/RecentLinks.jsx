import { useState } from 'react';
import { deleteLink } from '../api';

function shortenDisplay(url, max = 40) {
  if (url.length <= max) return url;
  return `${url.slice(0, max)}…`;
}

function formatExpiry(expiresAt) {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt) - Date.now();
  if (diff <= 0) return 'expired';
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return `${hours}h left`;
  return `${Math.floor(hours / 24)}d left`;
}

export default function RecentLinks({ links, onDeleted }) {
  const [deletingCode, setDeletingCode] = useState(null);

  if (links.length === 0) return null;

  async function handleDelete(code) {
    setDeletingCode(code);
    try {
      await deleteLink(code);
      onDeleted(code);
    } catch (err) {
      // fail silently
    } finally {
      setDeletingCode(null);
    }
  }

  return (
    <section className="mt-12">
      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
        Recent links
      </p>
      <ul className="divide-y divide-[#f0eef1] overflow-hidden rounded-2xl border border-border bg-surface">
        {links.map((link) => {
          const expiry = formatExpiry(link.expiresAt);
          return (
            <li key={link.code} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[6px] bg-accent-light font-mono text-[11px] font-medium uppercase text-accent-dark" aria-hidden="true">
                  {link.code.charAt(0)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={link.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate font-mono text-[13px] font-medium text-primary transition-colors hover:text-primary-dark"
                    >
                      {link.shortUrl.replace(/^https?:\/\//, '')}
                    </a>
                    {link.isCustomAlias && (
                      <span className="rounded-full bg-primary-light px-2 py-0.5 font-mono text-[10px] text-primary">alias</span>
                    )}
                    {expiry && (
                      <span className="rounded-full border border-border bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-faint">
                        {expiry}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-faint" title={link.longUrl}>
                    {shortenDisplay(link.longUrl)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="rounded-full bg-canvas px-2.5 py-1 font-mono text-xs text-ink-soft">
                  {link.visits} {link.visits === 1 ? 'visit' : 'visits'}
                </span>
                <button
                  onClick={() => handleDelete(link.code)}
                  disabled={deletingCode === link.code}
                  title="Delete link"
                  className="text-ink-faint transition-colors hover:text-danger disabled:opacity-40"
                  aria-label={`Delete ${link.shortUrl}`}
                >
                  {deletingCode === link.code ? (
                    <span className="text-xs">…</span>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path d="M2 3.5h10M5.5 3.5V2.5a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1M5 3.5l.5 8M9 3.5l-.5 8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
