function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="grid h-8 w-8 place-items-center rounded-[9px] bg-primary text-white shadow-[0_4px_10px_rgba(31,107,59,0.32)]"
        aria-hidden="true"
      >
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
          <path d="M7.5 10.5L10.5 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8.4 6.3H7.2A2.7 2.7 0 004.5 9v0a2.7 2.7 0 002.7 2.7h1.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M9.6 11.7h1.2A2.7 2.7 0 0013.5 9v0a2.7 2.7 0 00-2.7-2.7H9.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </span>
      <span className="font-display text-[22px] font-bold tracking-tight text-ink">snip</span>
    </div>
  );
}

export default function Header() {
  return (
    <header className="w-full">
      <nav className="flex items-center justify-between">
        <BrandMark />
        <span className="hidden items-center gap-1.5 rounded-full border border-primary/20 bg-primary-light px-3 py-1 font-mono text-[11px] font-medium text-primary sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          Fast, free, no account needed
        </span>
      </nav>

      <div className="mt-14 max-w-xl sm:mt-16">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
          Link shortener
        </p>
        <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.03] tracking-[-0.02em] text-ink sm:text-[54px]">
          Long links, made short{' '}
          <em className="italic text-primary">and shareable.</em>
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft sm:text-base">
          Paste a link below. You'll get one back that's shorter, trackable,
          and still goes exactly where the original did.
        </p>
      </div>
    </header>
  );
}
