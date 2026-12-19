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
    a: "It analyzes your match's wishlist, hobbies, dislikes, already-owned items, and ₹ budget (powered by AWS Strands Agents) to suggest thoughtful gifts.",
  },
];

export default function LandingPage({ onCreateGroup, onJoinGroup, onOpenAI, onLogin, onSignUp }) {
  const [openFaq, setOpenFaq] = useState(0);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="landing-wrap">
      {/* 1. Landing Navbar */}
      <header className="landing-nav">
        <div className="brand">
          <span>🎄</span>
          <span>SecretSanta</span>
        </div>
        <div className="landing-nav-links">
          <button className="nav-btn" onClick={() => scrollTo("how-it-works")}>
            How it works
          </button>
          <button className="nav-btn" onClick={() => scrollTo("features")}>
            Features
          </button>
          <button className="nav-btn" onClick={() => scrollTo("faq")}>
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

      {/* 2 & 3. Split Hero Section (l.jpeg inspired) */}
      <section className="split-hero">
        <div className="hero-left">
          <div className="pill-badge">✨ WeMakeDevs × AWS Winter Hacks</div>
          <h1 className="landing-title">Make Gifting Magical.</h1>
          <p className="landing-subtitle">
            Plan effortless Secret Santa exchanges with smart no-conflict pairing,
            QR invites, advanced wishlists in ₹, and personalized AI gift ideas.
          </p>

          <div className="hero-cta-stack">
            <button className="btn btn-gold hero-main-btn" onClick={onCreateGroup}>
              🎅 Create Your Secret Santa
            </button>
            <div className="hero-cta-pair">
              <button className="btn btn-red" onClick={onCreateGroup}>
                + Create a Group
              </button>
              <button className="btn btn-ghost" onClick={onJoinGroup}>
                🎫 Join a Group
              </button>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="festive-circle">
            <div className="festive-bells">🔔</div>
            <div className="festive-tree">🎄</div>
            <div className="festive-santa">🎅</div>
            <div className="festive-gift-float">🎁</div>
          </div>
        </div>
      </section>

      {/* 4. How It Works — 3 Simple Steps */}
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

      {/* 5. Features Showcase */}
      <section id="features" className="landing-section">
        <h2 className="section-heading">Everything You Need</h2>
        <p className="section-sub">Built for college hostels, friends, and office squads.</p>
        <div className="showcase-grid">
          <div className="emerald-card">
            <div className="feature-icon">👑</div>
            <h3>Smart Group Management</h3>
            <p className="panel-sub">Private/public groups, QR invite sharing, budget ₹, exchange date, and Admin / Co-Admin roles.</p>
          </div>
          <div className="emerald-card">
            <div className="feature-icon">📝</div>
            <h3>Advanced Wishlist System</h3>
            <p className="panel-sub">Product URLs, Must-Have / Surprise tags, likes, dislikes, colours, hobbies, and already-owned items.</p>
          </div>
          <div className="emerald-card">
            <div className="feature-icon">🎉</div>
            <h3>Interactive Gift Reveal</h3>
            <p className="panel-sub">Animated gift box, countdown timer, canvas scratch-to-reveal foil, confetti burst, and privacy locks.</p>
          </div>
          <div className="emerald-card">
            <div className="feature-icon">💬</div>
            <h3>Anonymous Chat</h3>
            <p className="panel-sub">Ask your match fun hint questions while keeping your Secret Santa identity completely hidden.</p>
          </div>
        </div>
      </section>

      {/* 6. AI Gift Assistant Preview */}
      <section className="landing-section">
        <div className="ai-preview-box">
          <div>
            <div className="pill-badge">🤖 Powered by AWS Strands Agents</div>
            <h2 className="section-heading" style={{ textAlign: "left" }}>
              AI Gift Assistant Preview
            </h2>
            <p className="panel-sub" style={{ maxWidth: "460px" }}>
              Stop guessing! Our AI scans your match&apos;s wishlist, hobbies, dislikes,
              and already-owned list to suggest thoughtful gifts right inside your ₹ budget.
            </p>
            <button className="btn btn-gold" onClick={onOpenAI}>
              Try AI Gift Assistant ✨
            </button>
          </div>

          <div className="ai-preview-mock">
            <div className="ai-bubble user" style={{ marginBottom: "10px", marginLeft: "auto", maxWidth: "85%" }}>
              Find a cozy gift for Priya (loves chai &amp; art) under ₹500
            </div>
            <div className="ai-bubble ai" style={{ marginBottom: "10px" }}>
              Here are 2 top picks skipping her already-owned items:
            </div>
            <div className="idea-card">
              <div className="idea-title">Handcrafted Chai Kulhads (Set of 2)</div>
              <span className="price-pill">~₹350</span>
            </div>
            <div className="idea-card" style={{ marginBottom: 0 }}>
              <div className="idea-title">Hardcover Sketch Journal + Light</div>
              <span className="price-pill">~₹480</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section className="landing-section">
        <h2 className="section-heading">Loved by Winter Squads</h2>
        <div className="feature-grid">
          <div className="emerald-card">
            <p className="panel-sub">&ldquo;Zero confusion with paper chits! The QR invite and scratch reveal made our hostel party unforgettable.&rdquo;</p>
            <strong style={{ display: "block", marginTop: "10px", color: "#fde68a" }}>— Aman K., Hostel Captain</strong>
          </div>
          <div className="emerald-card">
            <p className="panel-sub">&ldquo;The Already Own list saved me from buying a duplicate mug. AI gift ideas under ₹500 were spot on!&rdquo;</p>
            <strong style={{ display: "block", marginTop: "10px", color: "#fde68a" }}>— Priya S., Design Lead</strong>
          </div>
          <div className="emerald-card">
            <p className="panel-sub">&ldquo;Exclusion rules actually worked on the first draw, and Admin/Co-Admin controls made organizing effortless.&rdquo;</p>
            <strong style={{ display: "block", marginTop: "10px", color: "#fde68a" }}>— Sanjeev R., Team Organizer</strong>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="landing-section" style={{ maxWidth: "760px", margin: "0 auto" }}>
        <h2 className="section-heading">Frequently Asked Questions</h2>
        <div style={{ marginTop: "18px" }}>
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="faq-item"
              onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
            >
              <div className="faq-q">
                <span>{item.q}</span>
                <span>{openFaq === idx ? "−" : "+"}</span>
              </div>
              {openFaq === idx && <p className="faq-a">{item.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="landing-footer">
        <div className="brand">🎄 Secret Santa, Sorted</div>
        <p className="panel-sub" style={{ marginBottom: 0 }}>
          Built for WeMakeDevs × AWS Winter Hacks 2026 • Amplify, Cognito, Lambda, DynamoDB &amp; Strands Agents
        </p>
      </footer>
    </div>
  );
}