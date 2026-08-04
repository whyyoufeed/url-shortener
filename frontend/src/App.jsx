import { useEffect, useState, useCallback } from 'react';
import Header from './components/Header';
import ShortenForm from './components/ShortenForm';
import ResultCard from './components/ResultCard';
import RecentLinks from './components/RecentLinks';
import StatsStrip from './components/StatsStrip';
import { shortenUrl, fetchRecentLinks } from './api';

function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [links, setLinks] = useState([]);
  const [statsKey, setStatsKey] = useState(0);

  const loadLinks = useCallback(async () => {
    try {
      const data = await fetchRecentLinks();
      setLinks(data);
    } catch {}
  }, []);

  useEffect(() => { loadLinks(); }, [loadLinks]);

  async function handleSubmit(url, options) {
    setIsSubmitting(true);
    setError(null);
    try {
      const data = await shortenUrl(url, options);
      setResult(data);
      loadLinks();
      setStatsKey((k) => k + 1);
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDeleted(code) {
    setLinks((prev) => prev.filter((l) => l.code !== code));
  }

  return (
    <div className="min-h-screen">
      <section className="hero-wash relative overflow-hidden border-b border-border">
        <div className="mx-auto w-full max-w-3xl px-5 pb-28 pt-8 sm:pt-10">
          <Header />
        </div>
      </section>

      {/* pulled up to overlap the hero edge */}
      <main className="relative z-10 mx-auto -mt-16 w-full max-w-2xl px-5 pb-20">
        <ShortenForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        {result && <ResultCard result={result} />}

        <RecentLinks links={links} onDeleted={handleDeleted} />

        <StatsStrip refreshKey={statsKey} />

        <footer className="mt-16 text-center">
          <p className="font-mono text-[11px] text-ink-faint">
            Built with Express + React
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
