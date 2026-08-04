import { useState } from 'react';
import { validateUrl } from '../utils/validateUrl';

const EXPIRY_OPTIONS = [
  { value: 'never', label: 'Never expires' },
  { value: '1h',    label: '1 hour' },
  { value: '24h',   label: '24 hours' },
  { value: '7d',    label: '7 days' },
  { value: '30d',   label: '30 days' },
];

export default function ShortenForm({ onSubmit, isSubmitting }) {
  const [value, setValue] = useState('');
  const [alias, setAlias] = useState('');
  const [expiresIn, setExpiresIn] = useState('never');
  const [touched, setTouched] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const validation = validateUrl(value);
  const showError = touched && value.length > 0 && !validation.valid;

  function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    const result = validateUrl(value);
    if (!result.valid) return;
    onSubmit(result.normalized, { alias: alias.trim() || undefined, expiresIn });
  }

  return (
    <div className="rounded-2xl border border-[#e8e4ee] bg-surface p-5 shadow-[0_16px_34px_rgba(56,43,97,0.10)] sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-primary-light text-primary" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M7.5 10.5L10.5 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M8.4 6.3H7.2A2.7 2.7 0 004.5 9v0a2.7 2.7 0 002.7 2.7h1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M9.6 11.7h1.2A2.7 2.7 0 0013.5 9v0a2.7 2.7 0 00-2.7-2.7H9.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-ink">Shorten a link</h2>
          <p className="text-xs text-ink-soft">Paste a long URL and get a short one back.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="w-full">
        <label htmlFor="long-url" className="sr-only">Long URL to shorten</label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className={`flex flex-1 items-center rounded-[9px] border bg-surface px-3.5 transition-colors ${
            showError ? 'border-danger' : 'border-[#dedce4] focus-within:border-primary'
          }`}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="mr-2 shrink-0 text-ink-faint" aria-hidden="true">
              <path d="M6.2 8.8l2.6-2.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M7 5.4l1-1a2.3 2.3 0 013.3 3.3l-1 1M8 9.6l-1 1A2.3 2.3 0 013.7 7.3l1-1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              id="long-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://example.com/a-very-long-and-unwieldy-path"
              value={value}
              onChange={(e) => { setValue(e.target.value); if (!touched) setTouched(true); }}
              className="w-full bg-transparent py-3 font-mono text-[13px] text-ink placeholder:font-body placeholder:text-ink-faint focus:outline-none"
              aria-invalid={showError}
              aria-describedby={showError ? 'url-error' : undefined}
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting || value.length === 0}
            className="shrink-0 rounded-[9px] bg-primary px-6 py-3 font-display text-sm font-bold text-white shadow-[0_4px_10px_rgba(105,83,215,0.35)] transition-all hover:bg-primary-dark active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-primary sm:min-w-[150px]"
          >
            {isSubmitting ? 'Shortening…' : 'Shorten it'}
          </button>
        </div>

        <div className="mt-2 min-h-[20px] px-1">
          {showError && (
            <p id="url-error" role="alert" className="text-sm text-danger">{validation.reason}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowOptions((v) => !v)}
          className="mt-1 flex items-center gap-1.5 px-1 text-xs font-semibold text-primary transition-colors hover:text-primary-dark"
        >
          <svg
            width="12" height="12" viewBox="0 0 12 12" fill="none"
            className={`transition-transform ${showOptions ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {showOptions ? 'Fewer options' : 'Advanced options'}
        </button>

        {showOptions && (
          <div className="animate-collapse mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row">
            <div className="flex-1">
              <label htmlFor="alias" className="mb-1.5 block text-[11px] font-semibold text-ink-soft">
                Custom alias <span className="font-normal text-ink-faint">(optional)</span>
              </label>
              <div className="flex items-center overflow-hidden rounded-[6px] border border-[#dfdce5] bg-surface transition-colors focus-within:border-primary">
                <span className="whitespace-nowrap pl-3 pr-1 font-mono text-[11px] text-ink-faint">localhost/</span>
                <input
                  id="alias"
                  type="text"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  placeholder="my-brand"
                  maxLength={32}
                  className="flex-1 bg-transparent py-2.5 pr-3 font-mono text-[11px] text-ink-faint placeholder:text-ink-faint focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:w-44">
              <label htmlFor="expires-in" className="mb-1.5 block text-[11px] font-semibold text-ink-soft">
                Link expiry
              </label>
              <select
                id="expires-in"
                value={expiresIn}
                onChange={(e) => setExpiresIn(e.target.value)}
                className="w-full cursor-pointer appearance-none rounded-[6px] border border-[#dfdce5] bg-surface px-3 py-2.5 text-sm text-ink transition-colors focus:border-primary focus:outline-none"
              >
                {EXPIRY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
