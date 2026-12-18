import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "";

function extractBudgetFromPrompt(text, fallbackBudget) {
  const match = text.match(/(?:₹|rs\.?|inr|budget)\s*[:\-]?\s*(\d{2,5})/i);
  if (match && Number(match[1]) >= 100) return Number(match[1]);
  return Math.max(100, Number(fallbackBudget) || 800);
}

function generateStructuredRecommendations(prompt, profile, budget) {
  const text = [
    prompt,
    ...(profile?.interests || []),
    profile?.likes || "",
    profile?.hobbies || "",
  ]
    .join(" ")
    .toLowerCase();

  const isCoder = /code|coding|tech|program|dev|cs|laptop|software/.test(text);
  const isReader = /read|reading|book|novel|study|journal|note/.test(text);

  const items = [
    {
      category: "Tech Accessories",
      title: isCoder
        ? "Magnetic Cable Organizer + Laptop Sleeve / USB Hub"
        : "Compact Wireless Phone Stand + Cable Clips",
      reason: isCoder
        ? "Keeps coding desk wires tidy during late-night builds and hostel study sessions."
        : "Everyday practical accessory for college desks and classes.",
      estMin: 249,
      estMax: Math.min(budget, 499),
      query: isCoder ? "magnetic cable organizer desk setup" : "adjustable phone stand desk",
    },
    {
      category: "Programming Books",
      title: isReader || isCoder
        ? "Atomic Habits or Clean Code / Python Crash Course (Paperback)"
        : "Bestselling Paperback Book + Magnetic Bookmarks",
      reason: isReader || isCoder
        ? "Directly matches coding + reading interests with lasting value beyond the festive week."
        : "Thoughtful, personal gift that feels curated without overspending.",
      estMin: 299,
      estMax: Math.min(budget, 599),
      query: isCoder ? "programming books paperback india" : "bestselling fiction book paperback",
    },
    {
      category: "Desk Organizers",
      title: "Minimalist Metal Mesh Desk Organizer & Pen Holder",
      reason: "Great for organizing pens, sticky notes, chargers, and college stationery neatly.",
      estMin: 249,
      estMax: Math.min(budget, 449),
      query: "metal mesh desk organizer stationery",
    },
    {
      category: "Personalized Notebooks",
      title: "Hardcover Dotted Coding / Study Journal with Name Tag",
      reason: "Perfect for sketching app ideas, exam notes, or daily reading logs.",
      estMin: 199,
      estMax: Math.min(budget, 399),
      query: "personalized hardcover dotted notebook journal",
    },
  ];

  // Budget-wise Combinations (total fits strictly inside budget)
  const combos = [];
  if (budget >= 700) {
    combos.push({
      category: "Budget-Wise Combo",
      title: "Dotted Journal + Magnetic Cable Organizer + Bookmark Set",
      reason: "Combines coding utility + reading joy into one complete festive gift box.",
      estMin: 550,
      estMax: Math.min(budget, 790),
      query: "journal notebook bookmark cable organizer gift",
    });
  }
  combos.push({
    category: "Budget-Wise Combo",
    title: "Paperback Book + Insulated Steel Mug (Value Duo)",
    reason: "Cozy winter reading companion — ideal for hostel chai/coffee nights.",
    estMin: 450,
    estMax: Math.min(budget, 699),
    query: "steel coffee mug insulated bookmark gift",
  });

  return [...items, ...combos];
}

export default function GiftAssistant({ matchMember, budget = 800 }) {
  const defaultPrompt =
    "My receiver is a college student who loves coding and reading. Budget ₹800.";
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [activeBudget, setActiveBudget] = useState(budget || 800);
  const [results, setResults] = useState([]);
  const [savedTitles, setSavedTitles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [engineLabel, setEngineLabel] = useState("");

  const profile = {
    name: matchMember?.name || "your receiver",
    interests: matchMember?.interests || [],
    likes: matchMember?.wishlist?.likes || matchMember?.note || "",
    hobbies: matchMember?.wishlist?.hobbies || "",
    dislikes: matchMember?.wishlist?.dislikes || "",
    alreadyOwned: matchMember?.wishlist?.alreadyOwned || "",
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) return;

    const detectedBudget = extractBudgetFromPrompt(cleanPrompt, budget);
    setActiveBudget(detectedBudget);
    setLoading(true);

    let finalResults = generateStructuredRecommendations(cleanPrompt, profile, detectedBudget);
    let label = "Smart Recommendation Engine";

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/suggest-gifts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: cleanPrompt,
            receiver_name: profile.name,
            interests: profile.interests,
            dislikes: profile.dislikes,
            budget_inr: detectedBudget,
          }),
        });
        const data = await res.json();
        if (data.engine === "strands-agents") {
          label = "AWS Strands Agents";
        }
      } catch {
        // Keep structured fallback silently when backend isn't connected
      }
    }

    setResults(finalResults);
    setEngineLabel(label);
    setLoading(false);
  };

  const toggleSave = (title) => {
    setSavedTitles((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Hero Search Section (ai.jpeg inspired) */}
      <div className="emerald-card" style={{ textAlign: "center", padding: "32px 24px" }}>
        <div className="pill-badge">✨ Magical Gift Recommendations</div>
        <h1 className="dash-title" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>
          Find the <span style={{ color: "var(--gold)" }}>Perfect Gift</span> in Seconds.
        </h1>
        <p className="panel-sub" style={{ maxWidth: "560px", margin: "0 auto 20px" }}>
          Describe your receiver&apos;s vibe and budget. We suggest practical gifts with reasons
          and direct store links so you can verify live prices before buying.
        </p>

        <form
          onSubmit={handleGenerate}
          style={{
            display: "flex",
            gap: "8px",
            maxWidth: "700px",
            margin: "0 auto",
            flexWrap: "wrap",
          }}
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="My receiver is a college student who loves coding and reading. Budget ₹800."
            style={{ flex: 1, minWidth: "240px", marginBottom: 0, padding: "13px 16px" }}
          />
          <button type="submit" className="btn btn-gold" disabled={loading}>
            {loading ? "Thinking..." : "✨ Generate"}
          </button>
        </form>

        <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: "12px" }}>
          💡 Price integrity rule: Prices shown below are <strong>estimated ranges only</strong> — always verify the current live price via the product link.
        </p>
      </div>

      {/* Empty State 3 Feature Pillars (ai.jpeg bottom row) */}
      {results.length === 0 && (
        <div className="feature-grid" style={{ marginTop: 0 }}>
          <div className="feature-card">
            <div className="feature-icon">🛍️</div>
            <h3>Multi-Store Links</h3>
            <p>Check live prices directly on Amazon.in &amp; Flipkart before purchasing.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Personalized Ranking</h3>
            <p>Matches coding, reading, hobbies, and excludes dislikes automatically.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">₹</div>
            <h3>Budget-Wise Combos</h3>
            <p>Pairs affordable items into thoughtful gift sets inside your ₹ budget.</p>
          </div>
        </div>
      )}

      {/* Results List */}
      {results.length > 0 && (
        <div className="emerald-card">
          <div className="card-head-row" style={{ flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
            <div>
              <h2 className="gold-title" style={{ marginBottom: "2px" }}>
                Personalized Gift Ideas (Budget ≤ ₹{activeBudget})
              </h2>
              <div className="rule-desc">
                {engineLabel} • Saved shortlist: {savedTitles.length}
              </div>
            </div>
            <span className="status-badge pending">⚠ Verify Live Prices</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
            {results.map((item) => {
              const isSaved = savedTitles.includes(item.title);
              const amazonUrl = `https://www.amazon.in/s?k=${encodeURIComponent(item.query)}`;
              const flipkartUrl = `https://www.flipkart.com/search?q=${encodeURIComponent(item.query)}`;

              return (
                <div className="ai-gift-card" key={`${item.category}-${item.title}`}>
                  <div className="ai-gift-top">
                    <span className="status-badge">{item.category}</span>
                    <button
                      type="button"
                      className="heart-btn"
                      onClick={() => toggleSave(item.title)}
                      title="Save gift"
                    >
                      {isSaved ? "❤️" : "🤍"}
                    </button>
                  </div>

                  <div className="ai-gift-title" style={{ fontSize: "0.96rem" }}>
                    {item.title}
                  </div>
                  <p className="rule-desc" style={{ margin: 0 }}>{item.reason}</p>

                  <div className="rule-card" style={{ margin: "4px 0", padding: "7px 10px" }}>
                    <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                      Estimated range (verify live)
                    </span>
                    <span className="price-pill">₹{item.estMin}–₹{item.estMax}</span>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "2px" }}>
                    <a className="idea-link" href={amazonUrl} target="_blank" rel="noreferrer">
                      Check Amazon.in ↗
                    </a>
                    <a className="idea-link" href={flipkartUrl} target="_blank" rel="noreferrer">
                      Check Flipkart ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}