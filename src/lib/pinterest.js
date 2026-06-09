import { textToVector } from "./vectorise.js";
import { MOCK_PINS } from "./mockData.js";

const API_BASE = import.meta.env.VITE_API_BASE || "https://api.pinterest.com";

/**
 * Fetch up to `pageSize` pins and attach vectors.
 * Pass token=null to use shuffled mock data instead.
 */
export async function fetchBatch(token, pageSize = 100, cursor = null) {
  if (!token) return mockBatch(pageSize);

  let url = `${API_BASE}/v5/pins?page_size=${Math.min(pageSize, 100)}`;
  if (cursor) url += `&bookmark=${encodeURIComponent(cursor)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    let msg = `Pinterest API error (${res.status})`;
    try { const e = await res.json(); msg = e.message || msg; } catch {}
    throw new Error(msg);
  }

  const data = await res.json();
  const items = (data.items || []).map((p) => toPin(p));
  return { pins: items, cursor: data.bookmark || null };
}

function toPin(p) {
  const title = p.title || "Untitled";
  const desc  = p.description || "";
  return {
    id:    p.id,
    title,
    desc,
    img:   p.media?.images?.["400x300"]?.url || p.media?.images?.originals?.url || null,
    link:  p.link || null,
    vec:   textToVector(`${title} ${desc}`),
  };
}

function mockBatch(n) {
  // Shuffle a copy of the mock data and return n items
  const pool = [...MOCK_PINS, ...MOCK_PINS, ...MOCK_PINS]; // repeat to get ~100
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const pins = pool.slice(0, n).map((p, i) => ({
    id:    `${p.id}_${i}`,
    title: p.title,
    desc:  p.desc,
    img:   null,
    tags:  p.tags,
    vec:   textToVector(`${p.title} ${p.desc} ${(p.tags || []).join(" ")}`),
  }));
  return { pins, cursor: null };
}
