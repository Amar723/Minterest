/**
 * Core diversity algorithm.
 *
 * Step 1: Pick seeds from batch A at positions 20, 40, 60, 80, 100 (1-indexed).
 * Step 2: For each seed, find the 4 most DISSIMILAR pins from batch B.
 * Step 3: Deduplicate and return up to 20 pins.
 *
 * "Dissimilar" = lowest cosine similarity to the seed vector.
 * This means each seed pulls in content from a different neighbourhood,
 * forcing the final 20 to span the full diversity of batch B.
 */

export function cosineSim(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0, magA = 0, magB = 0;
  for (const k of keys) {
    const av = a[k] || 0;
    const bv = b[k] || 0;
    dot += av * bv;
    magA += av * av;
    magB += bv * bv;
  }
  if (!magA || !magB) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/**
 * Pick seed pins from batchA at positions 20, 40, 60, 80, 100 (1-indexed).
 * If batch is smaller than 100, picks evenly spaced positions instead.
 */
export function pickSeeds(batchA) {
  const n = batchA.length;
  const positions = [0.2, 0.4, 0.6, 0.8, 1.0].map(
    (p) => Math.min(Math.round(p * n) - 1, n - 1)
  );
  // dedupe indices in case batch is very small
  const unique = [...new Set(positions)];
  return unique.map((i) => ({ pin: batchA[i], sourceIndex: i + 1 }));
}

/**
 * For each seed, find the `perSeed` most DISSIMILAR pins from batchB.
 * Deduplicates across seeds. Returns up to perSeed * seeds.length pins.
 */
export function buildDiverseFeed(seeds, batchB, perSeed = 4) {
  const seen = new Set();
  const result = [];

  for (const { pin: seed } of seeds) {
    // Score every pin in batchB by similarity to this seed
    const scored = batchB
      .filter((p) => !seen.has(p.id))
      .map((p) => ({ pin: p, sim: cosineSim(p.vec, seed.vec) }))
      .sort((a, b) => a.sim - b.sim); // ascending = least similar first

    // Take the top `perSeed` most dissimilar
    const picks = scored.slice(0, perSeed);
    for (const { pin } of picks) {
      seen.add(pin.id);
      result.push(pin);
    }
  }

  return result;
}
