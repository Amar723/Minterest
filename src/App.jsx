import { useState, useCallback } from "react";
import { fetchBatch } from "./lib/pinterest.js";
import { pickSeeds, buildDiverseFeed } from "./lib/algorithm.js";
import PinGrid from "./components/PinGrid.jsx";
import "./App.css";

const STEPS = [
  "Fetching batch A…",
  "Selecting seeds at positions 20, 40, 60, 80, 100…",
  "Fetching batch B…",
  "Building diverse feed…",
  "Done",
];

export default function App() {
  const [token, setToken]       = useState("");
  const [feed, setFeed]         = useState([]);
  const [seeds, setSeeds]       = useState([]);
  const [step, setStep]         = useState(-1);
  const [error, setError]       = useState(null);
  const [usingMock, setUsingMock] = useState(false);

  const run = useCallback(async (useToken) => {
    setError(null);
    setFeed([]);
    setSeeds([]);

    try {
      // Step 1 — silent fetch batch A
      setStep(0);
      const { pins: batchA } = await fetchBatch(useToken || null, 100);

      // Step 2 — pick seeds at positions 20, 40, 60, 80, 100
      setStep(1);
      const selectedSeeds = pickSeeds(batchA);
      setSeeds(selectedSeeds.map((s) => s.pin));

      // Step 3 — silent fetch batch B (fresh, use cursor if available)
      setStep(2);
      const { pins: batchB } = await fetchBatch(useToken || null, 100);

      // Step 4 — for each seed, pick 4 most dissimilar pins from batch B
      setStep(3);
      const diverseFeed = buildDiverseFeed(selectedSeeds, batchB, 4);

      setStep(4);
      setFeed(diverseFeed);
    } catch (e) {
      setError(e.message);
      setStep(-1);
    }
  }, []);

  const handleRealFetch = () => {
    if (!token.trim()) return;
    setUsingMock(false);
    run(token.trim());
  };

  const handleDemo = () => {
    setUsingMock(true);
    run(null);
  };

  const loading = step >= 0 && step < 4;

  return (
    <div className="app">
      <div className="header">
        <h1>Pinterest diversity feed</h1>
        <p>
          Silently samples your feed at two points, picks seeds at positions
          20/40/60/80/100, then surfaces content maximally different from each seed.
        </p>
      </div>

      <div className="token-row">
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste your Pinterest access token…"
          onKeyDown={(e) => e.key === "Enter" && handleRealFetch()}
          disabled={loading}
        />
        <button className="btn btn-primary" onClick={handleRealFetch} disabled={loading || !token.trim()}>
          {loading ? "Running…" : "Build feed"}
        </button>
        <button className="btn" onClick={handleDemo} disabled={loading}>
          Try demo
        </button>
      </div>

      {loading && (
        <div className="progress">
          {STEPS.slice(0, 4).map((s, i) => (
            <div key={i} className={`step ${i < step ? "done" : i === step ? "active" : "pending"}`}>
              <span className="step-dot" />
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {usingMock && feed.length > 0 && (
        <div className="mock-banner">
          Demo mode — mock data is heavily handbag-weighted to show the problem the algorithm solves.
        </div>
      )}

      {seeds.length > 0 && !loading && (
        <div className="seeds-row">
          <span className="seeds-label">Seeds used (positions 20/40/60/80/100):</span>
          {seeds.map((s, i) => (
            <span key={i} className="seed-pill">{s.title}</span>
          ))}
        </div>
      )}

      {feed.length > 0 && !loading && (
        <>
          <div className="feed-header">
            <span>{feed.length} diverse pins</span>
            <button className="btn btn-sm" onClick={() => run(usingMock ? null : token)}>
              Refresh ↺
            </button>
          </div>
          <PinGrid pins={feed} />
        </>
      )}

      {!loading && !feed.length && !error && (
        <div className="empty">Enter a token or try demo data to generate your feed.</div>
      )}
    </div>
  );
}
