import { useState } from "react";

const FAQS = [
  {
    q: "Is Secret Santa, Sorted free for college groups and teams?",
    a: "Yes! It is completely free to create private or public groups, share QR codes, and run unlimited Secret Santa draws.",
  },
  {
    q: "Can anyone see who their Secret Santa is?",
    a: "Never! Every participant sees only their own assigned match. Only the authorized group Admin has privacy oversight controls.",
  },
  {
    q: "Can we prevent roommates or couples from getting matched?",
    a: "Yes. Our backtracking pairing algorithm respects all custom exclusions and guarantees zero self-gifting.",
  },
  {
    q: "How does the AI Gift Assistant work?",
    a: "It analyzes your match's wishlist, hobbies, dislikes, already-owned items, and ₹ budget (powered by AWS Strands Agents) to suggest thoughtful gifts with Amazon.in links.",
  },
];

const TEAM = [
  {
    initials: "HK",
    name: "Himanshu Kumar",
    role: "Frontend & UI/UX",
    note: "Built the responsive emerald glass interface, interactive dashboard, Secret Santa reveal flow, and mobile layout.",
  },
  {
    initials: "SS",
    name: "Sanjeev Kumar Singh",
    role: "Backend & AWS Serverless",
    note: "Architected the Python 3.13 AWS Lambda backend, DynamoDB schema, SAM template, and Bedrock / Strands AI Gift Ranker.",
  },
];

const AI_PREVIEW_IDEAS = [
  {
    title: "Ceramic Coffee Mug & Coaster Set",
    range: "Est. ₹350 – ₹750 (verify live on Amazon.in)",
    query: "ceramic coffee mug coaster gift set",
  },
  {
    title: "Warm Scented Soy Candle",
    range: "Est. ₹300 – ₹650 (verify live on Amazon.in)",
    query: "scented soy candle gift",
  },
  {
    title: "Minimalist Desk Organizer",
    range: "Est. ₹450 – ₹950 (verify live on Amazon.in)",
    query: "minimalist desk organizer",
  },
];

const TABS = [
  { id: "features", label: "Everything You Need" },
  { id: "ai", label: "AI Gift Preview" },
  { id: "team", label: "Team" },
  { id: "faq", label: "FAQ" },
];

export default function LandingPage({ onCreateGroup, onJoinGroup, onOpenAI, onLogin, onSignUp }) {
  const [exploreOpen, setExploreOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("features");
  const [openFaq, setOpenFaq] = useState(0);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const openSectionTab = (tabId) => {
    setActiveTab(tabId);
    setExploreOpen(true);
    setTimeout(() => {
      document.getElementById("explore-more")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  return (
    <div className="landing-wrap">
      {/* 1. Landing Navbar */}
      <header className="landing-nav">
        <div className="brand">
          <span>{"\uD83C\uDF84"}</span>
          <span>SecretSanta</span>
        </div>
        <div className="landing-nav-links">
          <button className="nav-btn" onClick={() => scrollTo("how-it-works")}>
            How it works
          </button>
          <button className="nav-btn" onClick={() => openSectionTab("features")}>
            Features
          </button>
          <button className="nav-btn" onClick={() => openSectionTab("faq")}>
            FAQ
          </button>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button className="btn btn-ghost btn-sm" onClick={onLogin}>
            Login
          </button>
          <button className="btn btn-gold btn-sm" onClick={onSignUp || onLogin}>
            Sign Up
          </button>
        </div>
      </header>

      {/* 2. Split Hero Section */}
      <section className="split-hero">
        <div className="hero-left">
          <div className="pill-badge">{"\u2728"} WeMakeDevs {"\u00D7"} AWS Winter Hacks</div>
          <h1 className="landing-title">Make Gifting Magical.</h1>
          <p className="landing-subtitle">
            Plan effortless Secret Santa exchanges with smart no-conflict pairing,
            QR invites, advanced wishlists in {"\u20B9"}, and personalized AI gift ideas.
          </p>

          <div className="hero-cta-stack">
            <button className="btn btn-gold hero-main-btn" onClick={onCreateGroup}>
              {"\uD83C\uDF85"} Create Your Secret Santa
            </button>
            <div className="hero-cta-pair">
              <button className="btn btn-red" onClick={onCreateGroup}>
                + Create a Group
              </button>
              <button className="btn btn-ghost" onClick={onJoinGroup}>
                {"\uD83C\uDFAB"} Join a Group
              </button>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="festive-circle">
            <div className="festive-bells">{"\uD83D\uDD14"}</div>
            <div className="festive-tree">{"\uD83C\uDF84"}</div>
            <div className="festive-santa">{"\uD83C\uDF85"}</div>
            <div className="festive-gift-float">{"\uD83C\uDF81"}</div>
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="landing-section">
        <h2 className="section-heading">How It Works</h2>
        <p className="section-sub">Start your Secret Santa exchange in under 2 minutes.</p>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="step-num">01</div>
            <h3>Create or Join a Group</h3>
            <p>Set privacy, INR budget, and exchange date — then share a unique code or QR.</p>
          </div>
          <div className="feature-card">
            <div className="step-num">02</div>
            <h3>Add Wishlists &amp; Rules</h3>
            <p>Save favourite products, dislikes, hobbies, and custom pairing exclusions.</p>
          </div>
          <div className="feature-card">
            <div className="step-num">03</div>
            <h3>Scratch, Reveal &amp; Gift</h3>
            <p>Enjoy the 3-2-1 countdown, scratch foil reveal, confetti, and AI gift ideas.</p>
          </div>
        </div>
      </section>

      {/* 4. Single Clickable Explore Drawer (Features, AI Preview, Team, FAQ) */}
      <section id="explore-more" className="landing-section" style={{ paddingTop: "8px" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => setExploreOpen((prev) => !prev)}
            style={{
              width: "100%",
              maxWidth: "560px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              padding: "14px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(246, 201, 94, 0.45)",
              background: "linear-gradient(135deg, rgba(22, 68, 52, 0.9), rgba(15, 44, 34, 0.95))",
              color: "#f6c95e",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: "pointer",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
            }}
          >
            <span>Explore Features, AI Preview, Team &amp; FAQ</span>
            <span style={{ fontSize: "1.1rem" }}>{exploreOpen ? "\u25B2" : "\u25BC"}</span>
          </button>
        </div>

        {exploreOpen && (
          <div
            style={{
              marginTop: "18px",
              padding: "18px",
              borderRadius: "20px",
              border: "1px solid rgba(246, 201, 94, 0.22)",
              background: "rgba(15, 44, 34, 0.72)",
              backdropFilter: "blur(14px)",
            }}
          >
            {/* Compact Tab Bar */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                overflowX: "auto",
                paddingBottom: "10px",
                marginBottom: "16px",
                WebkitOverflowScrolling: "touch",
              }}
            >
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      flex: "0 0 auto",
                      padding: "8px 16px",
                      borderRadius: "999px",
                      border: active ? "1px solid #f6c95e" : "1px solid rgba(255,255,255,0.16)",
                      background: active ? "#f6c95e" : "rgba(8, 24, 19, 0.65)",
                      color: active ? "#081813" : "#e8f3ee",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Everything You Need */}
            {activeTab === "features" && (
              <div>
                <h3 className="section-heading" style={{ fontSize: "1.35rem", marginBottom: "6px" }}>
                  Everything You Need
                </h3>
                <p className="section-sub" style={{ marginBottom: "14px" }}>
                  Built for college hostels, friends, and office squads.
                </p>
                <div className="showcase-grid">
                  <div className="emerald-card">
                    <div className="feature-icon">{"\uD83D\uDC51"}</div>
                    <h3>Smart Group Management</h3>
                    <p className="panel-sub">
                      Private/public groups, QR invite sharing, budget in {"\u20B9"}, exchange date, and Admin / Co-Admin roles.
                    </p>
                  </div>
                  <div className="emerald-card">
                    <div className="feature-icon">{"\uD83D\uDCDD"}</div>
                    <h3>Privacy-First Pairing</h3>
                    <p className="panel-sub">
                      Backtracking algorithm prevents self-matching and respects custom exclusions. Pairings stay private.
                    </p>
                  </div>
                  <div className="emerald-card">
                    <div className="feature-icon">{"\uD83C\uDF81"}</div>
                    <h3>AI Gift Assistant</h3>
                    <p className="panel-sub">
                      Ranked gift suggestions tailored to hobbies, dislikes, and budget with direct Amazon.in search links.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: AI Gift Preview */}
            {activeTab === "ai" && (
              <div>
                <h3 className="section-heading" style={{ fontSize: "1.35rem", marginBottom: "6px" }}>
                  AI Gift Assistant Preview
                </h3>
                <p className="section-sub" style={{ marginBottom: "14px" }}>
                  Sample suggestions powered by AWS Strands Agents. Prices are estimated ranges — always verify live on Amazon.in.
                </p>
                <div className="showcase-grid">
                  {AI_PREVIEW_IDEAS.map((idea) => (
                    <div className="emerald-card" key={idea.title}>
                      <h3>{idea.title}</h3>
                      <p className="panel-sub" style={{ marginBottom: "12px" }}>{idea.range}</p>
                      <a
                        className="btn btn-gold btn-sm"
                        href={`https://www.amazon.in/s?k=${encodeURIComponent(idea.query)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Search on Amazon.in
                      </a>
                    </div>
                  ))}
                </div>
                {onOpenAI && (
                  <div style={{ marginTop: "14px", textAlign: "center" }}>
                    <button className="btn btn-ghost btn-sm" onClick={onOpenAI}>
                      Open Full AI Gift Assistant
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Team (Himanshu & Sanjeev only) */}
            {activeTab === "team" && (
              <div>
                <h3 className="section-heading" style={{ fontSize: "1.35rem", marginBottom: "6px" }}>
                  Built by Our Team
                </h3>
                <p className="section-sub" style={{ marginBottom: "14px" }}>
                  WeMakeDevs {"\u00D7"} AWS Winter Hacks
                </p>
                <div className="showcase-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
                  {TEAM.map((member) => (
                    <div className="emerald-card" key={member.name}>
                      <div
                        style={{
                          width: "44px",
                          height: "44px",
                          borderRadius: "50%",
                          background: "#f6c95e",
                          color: "#081813",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 800,
                          marginBottom: "10px",
                        }}
                      >
                        {member.initials}
                      </div>
                      <h3 style={{ marginBottom: "4px" }}>{member.name}</h3>
                      <p style={{ color: "#f6c95e", fontSize: "0.85rem", fontWeight: 600, marginBottom: "8px" }}>
                        {member.role}
                      </p>
                      <p className="panel-sub">{member.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: FAQ */}
            {activeTab === "faq" && (
              <div>
                <h3 className="section-heading" style={{ fontSize: "1.35rem", marginBottom: "12px" }}>
                  Frequently Asked Questions
                </h3>
                <div style={{ display: "grid", gap: "10px" }}>
                  {FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={item.q}
                        style={{
                          borderRadius: "14px",
                          border: "1px solid rgba(255,255,255,0.14)",
                          background: "rgba(8, 24, 19, 0.6)",
                          overflow: "hidden",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                          style={{
                            width: "100%",
                            padding: "13px 16px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "12px",
                            textAlign: "left",
                            background: "transparent",
                            border: "none",
                            color: "#f4f7f5",
                            fontWeight: 600,
                            fontSize: "0.93rem",
                            cursor: "pointer",
                          }}
                        >
                          <span>{item.q}</span>
                          <span style={{ color: "#f6c95e" }}>{isOpen ? "\u2212" : "+"}</span>
                        </button>
                        {isOpen && (
                          <p style={{ padding: "0 16px 14px", margin: 0, color: "#cfe0d9", fontSize: "0.9rem", lineHeight: 1.5 }}>
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}