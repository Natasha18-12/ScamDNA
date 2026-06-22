import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import NetworkGraph from "../components/NetworkGraph";
import Dashboard from "../components/Dashboard";

const splashMessages = [
  "Cross-linking wallets, handles, and domains.",
  "Mapping hidden scam relationships in real time.",
  "Preparing dark-mode investigation command center.",
];

const Home = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [relatedCases, setRelatedCases] = useState([]);
  const [riskScore, setRiskScore] = useState(0);
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [error, setError] = useState("");
  const [splashVisible, setSplashVisible] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const hideTimer = window.setTimeout(() => {
      setSplashVisible(false);
    }, 2400);

    const rotateTimer = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % splashMessages.length);
    }, 800);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearInterval(rotateTimer);
    };
  }, []);

  const handleSearch = async () => {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      setError("Enter a phone number, Telegram ID, website, or wallet to investigate.");
      return;
    }

    setIsLoading(true);
    setSummaryLoading(true);
    setError("");
    setSummary("");

    try {
      const response = await API.get(`/search?q=${encodeURIComponent(normalizedQuery)}`);
      const data = response.data;

      if (data.message) {
        setResult(null);
        setRelatedCases([]);
        setRiskScore(0);
        setSummary("");
        setError(data.message);
        return;
      }

      const found = data.target;

      setResult({
        phone: String(found.Phone ?? "-"),
        telegram: found.Telegram || "Not available",
        website: found.Website || "Not available",
        wallet: found.Wallet || "Not available",
        scamType: found.ScamType || "Unknown",
        riskLevel: found.RiskLevel || "Unknown",
        city: found.City || "Unknown",
      });

      setRelatedCases(data.network || []);
      setRiskScore(data.risk_score || 0);

      try {
        const summaryResponse = await API.get(`/summary?q=${encodeURIComponent(normalizedQuery)}`);
        setSummary(summaryResponse.data.summary || "Summary unavailable for this case.");
      } catch (summaryError) {
        console.error("Summary Error:", summaryError);
        setSummary("AI summary is temporarily unavailable, but the connected risk indicators are ready below.");
      }
    } catch (searchError) {
      console.error("Search Error:", searchError);
      setError("The investigation service could not be reached. Please verify the backend is running on port 8000.");
      setResult(null);
      setRelatedCases([]);
      setRiskScore(0);
    } finally {
      setIsLoading(false);
      setSummaryLoading(false);
    }
  };

  const threatLevel = riskScore >= 70 ? "Critical" : riskScore >= 40 ? "Elevated" : "Contained";

  const intelligenceCards = useMemo(() => {
    if (!result) return [];

    return [
      {
        key: "result",
        className: "result-card",
        eyebrow: "Primary Target",
        title: "Investigation Result",
        popup: "This block captures the identity trail you are actively investigating.",
        body: (
          <div className="card-data-list">
            <div className="result-item">
              <span>Phone</span>
              <strong>{result.phone}</strong>
            </div>
            <div className="result-item">
              <span>Telegram</span>
              <strong>{result.telegram}</strong>
            </div>
            <div className="result-item">
              <span>Website</span>
              <strong>{result.website}</strong>
            </div>
            <div className="result-item">
              <span>Wallet</span>
              <strong>{result.wallet}</strong>
            </div>
            <div className="result-item">
              <span>Scam Type</span>
              <strong>{result.scamType}</strong>
            </div>
            <div className="result-item">
              <span>City</span>
              <strong>{result.city}</strong>
            </div>
          </div>
        ),
      },
      {
        key: "assets",
        className: "assets-card",
        eyebrow: "Asset Mesh",
        title: "Connected Assets",
        popup: "It reveals the digital footprint bound to the current suspect profile.",
        body: (
          <div className="asset-pill-grid">
            <div className="asset-pill">
              <span>Telegram</span>
              <strong>{result.telegram}</strong>
            </div>
            <div className="asset-pill">
              <span>Website</span>
              <strong>{result.website}</strong>
            </div>
            <div className="asset-pill">
              <span>Wallet</span>
              <strong>{result.wallet}</strong>
            </div>
          </div>
        ),
      },
      {
        key: "network",
        className: "network-card",
        eyebrow: "Live Linkage",
        title: "Connected Network",
        popup: "This panel tracks how far the scam entity branches across known cases.",
        body: (
          <div className="network-metrics">
            <div className="metric-ring">
              <div className="metric-ring__core">
                <strong>{riskScore}</strong>
                <span>Risk</span>
              </div>
            </div>
            <div className="network-copy">
              <div className="network-copy__row">
                <span>Related cases</span>
                <strong>{relatedCases.length}</strong>
              </div>
              <div className="network-copy__row">
                <span>Threat level</span>
                <strong>{threatLevel}</strong>
              </div>
              <div className="network-copy__row">
                <span>Risk level</span>
                <strong>{result.riskLevel}</strong>
              </div>
            </div>
          </div>
        ),
      },
      {
        key: "summary",
        className: "summary-card",
        eyebrow: "AI Narrative",
        title: "Investigation Summary",
        popup: "It is generated from matched records, connected assets, and the risk pattern.",
        body: (
          <div className="summary-copy">
            {summaryLoading ? (
              <div className="summary-skeleton">
                <span />
                <span />
                <span />
              </div>
            ) : (
              <p>{summary}</p>
            )}
          </div>
        ),
      },
    ];
  }, [relatedCases.length, result, riskScore, summary, summaryLoading, threatLevel]);

  return (
    <div className="home-shell">
      {splashVisible && (
        <div className="splash-screen">
          <div className="splash-screen__core">
            <div className="splash-grid" />
            <div className="splash-badge">ScamDNA</div>
            <h1>Signal-first cyber investigation UI</h1>
            <p>{splashMessages[messageIndex]}</p>
            <div className="splash-loader">
              <span />
            </div>
          </div>
        </div>
      )}

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      <main className="home-container">
        <section className="hero-card">
          <div className="hero-topline">
            <span className="hero-chip">Dark investigation mode</span>
            <span className="hero-chip">AI-enhanced case correlation</span>
          </div>

          <div className="hero-layout">
            <div className="hero-copy">
              <p className="section-label">ScamDNA Command Center</p>
              <h1>Analyze, Correlate, and Investigate Digital Scam Networks in Real Time.</h1>
              <p className="hero-description">
                Search one signal and reveal the surrounding assets, linked cases, AI-written summary,
                and a more visual threat network.
              </p>

              <div className="hero-stats">
                <div className="hero-stat-card">
                  <strong>360</strong>
                  <span>Entity tracing</span>
                </div>
                <div className="hero-stat-card">
                  <strong>Live</strong>
                  <span>Case linking</span>
                </div>
                <div className="hero-stat-card">
                  <strong>AI</strong>
                  <span>Summary engine</span>
                </div>
              </div>
            </div>

            <div className="hero-search-panel">
              <div className="search-panel__shine" />
              <label className="search-label" htmlFor="investigation-query">
                Launch New Investigation
              </label>
              <input
                id="investigation-query"
                className="search-box"
                type="text"
                placeholder="Search phone, Telegram, website, or wallet"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSearch();
                  }
                }}
              />

              <div className="search-actions">
                <button className="search-btn" onClick={handleSearch} disabled={isLoading}>
                  <span>{isLoading ? "Investigating..." : "Investigate"}</span>
                  <span className="search-btn__glow" />
                </button>

                <div className="search-hover-note">
                  <strong>Hover insight</strong>
                  <p>Press to spin up the network map, risk score, and AI-backed investigation brief.</p>
                </div>
              </div>

              {error && <div className="error-banner">{error}</div>}
            </div>
          </div>

          {result && (
            <>
              <section className="intelligence-section">
                <div className="section-heading">
                  <div>
                    <p className="section-label">Investigation Deck</p>
                    <h2>Interactive case intelligence</h2>
                  </div>
                  <div className="section-heading__meta">
                    <span>Threat: {threatLevel}</span>
                    <span>Score: {riskScore}/100</span>
                  </div>
                </div>

                <div className="investigation-grid">
                  {intelligenceCards.map((card) => (
                    <article key={card.key} className={`info-card ${card.className}`}>
                      <div className="info-card__glow" />
                      <div className="info-card__popup">{card.popup}</div>
                      <p className="card-eyebrow">{card.eyebrow}</p>
                      <h3>{card.title}</h3>
                      {card.body}
                    </article>
                  ))}
                </div>
              </section>

              <div className="report-row">
                <button
                  className="report-btn"
                  onClick={() =>
                    window.open(
                      `${API.defaults.baseURL}/generate-report/${encodeURIComponent(result.phone)}`,
                      "_blank"
                    )
                  }
                >
                  Generate Investigation Report
                </button>
              </div>

              <section className="graph-section">
                <div className="section-heading">
                  <div>
                    <p className="section-label">Graph Intelligence</p>
                    <h2>Connected entity map</h2>
                  </div>
                  <div className="section-heading__meta">
                    <span>{relatedCases.length} linked cases</span>
                    <span>{result.scamType}</span>
                  </div>
                </div>

                <NetworkGraph result={result} relatedCases={relatedCases} riskScore={riskScore} />
              </section>

              <Dashboard riskScore={riskScore} relatedCasesCount={relatedCases.length} />
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default Home;
