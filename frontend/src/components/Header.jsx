function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="grid h-8 w-8 place-items-center rounded-[9px] bg-primary font-display text-[19px] font-semibold italic text-white shadow-[0_4px_10px_rgba(105,83,215,0.35)]"
        aria-hidden="true"
      >
        s
      </span>
      <span className="font-display text-[22px] font-bold tracking-tight text-ink">snip</span>
    </div>
  );
}

export default function Header() {
  return (
    <header className="w-full">
      <BrandMark />

      <div className="mt-12 max-w-xl sm:mt-16">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
          Link shortener
        </p>
        <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.03] tracking-[-0.02em] text-ink sm:text-[52px]">
          Turn a sprawling URL into something you can{' '}
          <em className="italic text-primary">say out loud.</em>
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft sm:text-base">
          Paste a link below. You'll get one back that's shorter, trackable,
          and still goes exactly where the original did.
        </p>
      </div>
    </header>
  );
}
