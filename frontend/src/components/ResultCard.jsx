import { useState } from 'react';

function shortenDisplay(url, max = 46) {
  if (url.length <= max) return url;
  return `${url.slice(0, max)}…`;
}

function formatExpiry(expiresAt) {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt) - Date.now();
  if (diff <= 0) return 'Expired';
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return `Expires in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Expires in ${days}d`;
}

export default function ResultCard({ result }) {
  const [copied, setCopied] = useState(false);

  const percentShorter = Math.round(
    (1 - result.shortUrl.length / result.longUrl.length) * 100
  );
  const isActuallyShorter = result.shortUrl.length < result.longUrl.length;
  const expiry = formatExpiry(result.expiresAt);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="animate-collapse mt-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_24px_rgba(22,35,26,0.07)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">Original</p>
        <div className="flex items-center gap-2">
          {expiry && (
            <span className="rounded-full border border-border bg-canvas px-2.5 py-0.5 font-mono text-[11px] text-ink-soft">
              {expiry}
            </span>
          )}
          {result.isCustomAlias && (
            <span className="rounded-full bg-primary-light px-2.5 py-0.5 font-mono text-[11px] text-primary">
              custom alias
            </span>
          )}
          {isActuallyShorter ? (
            <span className="rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-dark">
              {percentShorter}% shorter
            </span>
          ) : (
            <span className="rounded-full bg-canvas border border-border px-2.5 py-0.5 font-mono text-[11px] text-ink-soft">
              already short
            </span>
          )}
        </div>
      </div>

      <p className="mt-1.5 truncate font-mono text-sm text-ink-soft line-through decoration-ink-faint/60" title={result.longUrl}>
        {shortenDisplay(result.longUrl)}
      </p>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 2v10m0 0l4-4m-4 4L4 8" stroke="#8fbfa0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div className="h-px flex-1 bg-border" />
      </div>

      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">Your short link</p>
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a
          href={result.shortUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 truncate font-mono text-lg font-medium text-ink transition-colors hover:text-primary"
        >
          {result.shortUrl}
        </a>
        <button
          onClick={handleCopy}
          className={`shrink-0 rounded-[9px] px-4 py-2 font-display text-sm font-semibold transition-all active:scale-[0.98] ${
            copied
              ? 'animate-pop bg-accent-light text-accent-dark'
              : 'bg-primary text-white shadow-[0_4px_10px_rgba(31,107,59,0.30)] hover:bg-primary-dark'
          }`}
        >
          {copied ? 'Copied ✓' : 'Copy link'}
        </button>
      </div>
    </div>
  );
}
