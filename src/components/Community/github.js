// Tiny cached client for the public GitHub API. Unauthenticated calls are rate
// limited (60/hour per visitor), so results are cached in localStorage for 10 minutes
// and every caller must cope with a rejected promise.
export const REPO = 'starlox0/onlysecurity';
const TTL = 10 * 60 * 1000;

export async function ghGet(path) {
  const key = `os-gh:${path}`;
  try {
    const hit = JSON.parse(localStorage.getItem(key) || 'null');
    if (hit && Date.now() - hit.t < TTL) return hit.d;
  } catch (e) { /* ignore */ }
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    headers: {Accept: 'application/vnd.github+json'},
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const d = await res.json();
  try { localStorage.setItem(key, JSON.stringify({t: Date.now(), d})); } catch (e) { /* full */ }
  return d;
}

export function timeAgo(iso) {
  const s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
  const u = [['y', 31536000], ['mo', 2592000], ['d', 86400], ['h', 3600], ['m', 60]];
  for (const [l, n] of u) if (s >= n) return `${Math.floor(s / n)}${l} ago`;
  return 'just now';
}
