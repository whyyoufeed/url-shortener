const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

async function parseJsonSafe(response) {
  try { return await response.json(); } catch { return null; }
}

export async function shortenUrl(url, { alias, expiresIn } = {}) {
  const response = await fetch(`${API_BASE}/api/shorten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, alias: alias || undefined, expiresIn: expiresIn || undefined }),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) throw new Error(data?.error || 'Something went wrong.');
  return data;
}

export async function fetchRecentLinks() {
  const response = await fetch(`${API_BASE}/api/links`);
  const data = await parseJsonSafe(response);
  if (!response.ok) throw new Error(data?.error || 'Could not load recent links.');
  return data.links;
}

export async function fetchStats() {
  const response = await fetch(`${API_BASE}/api/stats`);
  const data = await parseJsonSafe(response);
  if (!response.ok) throw new Error(data?.error || 'Could not load stats.');
  return data;
}

export async function deleteLink(code) {
  const response = await fetch(`${API_BASE}/api/links/${code}`, { method: 'DELETE' });
  const data = await parseJsonSafe(response);
  if (!response.ok) throw new Error(data?.error || 'Could not delete link.');
  return data;
}
