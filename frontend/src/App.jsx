import { useEffect, useState } from "react";
import { generateInviteCode, getGiftIdeas, solvePairing } from "./utils/santaLogic";

const STORAGE_KEY = "secret_santa_sorted_v1";
const ALL_INTERESTS = ["Tech", "Coffee", "Chai", "Books", "Music", "Gaming", "Travel", "Art"];

const DEFAULT_MEMBERS = [
  { name: "Himanshu", interests: ["Tech", "Coffee"], note: "Surprise me!", exclude: "Sanjeev" },
  { name: "Sanjeev", interests: ["Gaming", "Books"], note: "Sci-fi or desk stuff", exclude: "Himanshu" },
  { name: "Aman", interests: ["Music", "Travel"], note: "Winter accessories", exclude: "" },
  { name: "Priya", interests: ["Art", "Chai"], note: "Handmade or cozy!", exclude: "" },
];

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 5.7) % 100}%`,
  duration: `${8 + (i % 6) * 2.1}s`,
  delay: `${(i % 5) * -1.8}s`,
  size: `${10 + (i % 3) * 5}px`,
}));

export default function App() {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  })();

  const [page, setPage] = useState("home");
  const [user, setUser] = useState(saved?.user || { name: "Himanshu", email: "host@college.edu" });
  const [showAuth, setShowAuth] = useState(false);
  const [authName, setAuthName] = useState(user.name);
  const [authEmail, setAuthEmail] = useState(user.email);

  const [groupName, setGroupName] = useState(saved?.groupName || "Winter Hostel Squad 2026");
  const [inviteCode, setInviteCode] = useState(saved?.inviteCode || "SNOW26");
  const [budget, setBudget] = useState(saved?.budget || 500);
  const [members, setMembers] = useState(saved?.members || DEFAULT_MEMBERS);
  const [pairings, setPairings] = useState(saved?.pairings || null);
  const [boughtMap, setBoughtMap] = useState(saved?.boughtMap || {});

  const [joinName, setJoinName] = useState("");
  const [joinNote, setJoinNote] = useState("");
  const [joinTags, setJoinTags] = useState(["Tech", "Coffee"]);
  const [joinExclude, setJoinExclude] = useState("");

  const [activeUser, setActiveUser] = useState(members[0]?.name || "Himanshu");
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, groupName, inviteCode, budget, members, pairings, boughtMap })
    );
  }, [user, groupName, inviteCode, budget, members, pairings, boughtMap]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(inviteCode);
    notify(`Invite code "${inviteCode}" copied!`);
  };

  const newSquad = () => {
    const code = generateInviteCode();
    setInviteCode(code);
    setPairings(null);
    setBoughtMap({});
    setRevealed(false);
    setPage("dashboard");
    notify(`New invite code generated: ${code}`);
  };

  const handleAuthSave = (e) => {
    e.preventDefault();
    if (!authName.trim() || !authEmail.trim()) return;
    setUser({ name: authName.trim(), email: authEmail.trim() });
    setShowAuth(false);
    notify(`Signed in as ${authName.trim()} (Cognito-ready)`);
  };

  const toggleTag = (tag) => {
    setJoinTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleJoin = (e) => {
    e.preventDefault();
    const name = joinName.trim();
    if (!name) return setError("Apna naam daalo pehle.");
    if (members.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
      return setError("Yeh naam already squad mein hai.");
    }
    setMembers([...members, { name, interests: joinTags, note: joinNote.trim(), exclude: joinExclude }]);
    setJoinName("");
    setJoinNote("");
    setJoinExclude("");
    setError("");
    setPairings(null);
    setRevealed(false);
    setPage("dashboard");
    notify(`${name} joined ${groupName}!`);
  };

  const removeMember = (name) => {
    setMembers(members.filter((m) => m.name !== name));
    setPairings(null);
    setRevealed(false);
    notify(`${name} removed.`);
  };

  const handleDraw = () => {
    const res = solvePairing(members);
    if (!res) {
      setError("Valid pairing nahi bani! Kam se kam 3 members rakho ya exclusions kam karo.");
      return;
    }
    setError("");
    setPairings(res);
    setBoughtMap({});
    setRevealed(false);
    setActiveUser(members[0].name);
    notify("Secret Santa draw completed!");
  };

  const toggleBought = () => {
    setBoughtMap((prev) => ({ ...prev, [activeUser]: !prev[activeUser] }));
  };

  const matchName = pairings ? pairings[activeUser] : null;
  const matchObj = members.find((m) => m.name === matchName);
  const ideas = matchObj ? getGiftIdeas(matchObj.interests, budget, matchObj.note) : [];
  const isBought = Boolean(boughtMap[activeUser]);

  return (
    <div className="app-shell">
      {/* Ambient Snowfall */}
      <div className="snow-layer" aria-hidden="true">
        {SNOWFLAKES.map((s) => (
          <span
            key={s.id}
            className="snowflake"
            style={{
              left: s.left,
              fontSize: s.size,
              animationDuration: s.duration,
              animationDelay: s.delay,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="brand" onClick={() => setPage("home")}>
          <span>🎁</span>
          <span>Secret Santa, Sorted</span>
        </div>
        <div className="nav-links">
          <button className={`nav-btn ${page === "home" ? "active" : ""}`} onClick={() => setPage("home")}>
            Home
          </button>
          <button className={`nav-btn ${page === "join" ? "active" : ""}`} onClick={() => setPage("join")}>
            Join &amp; Rules
          </button>
          <button className={`nav-btn ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}>
            Dashboard
          </button>
        </div>
        <div className="nav-actions">
          <button className="user-pill" onClick={() => setShowAuth(true)}>
            <span>🎅</span>
            <span>{user.name}</span>
          </button>
        </div>
      </nav>

      <main className="container">
        {/* HOME */}
        {page === "home" && (
          <section className="hero">
            <div className="pill-badge">✨ WeMakeDevs × AWS Winter Hacks</div>
            <h1>Secret Santa, Sorted</h1>
            <p>
              Hassle-free festive gift exchanges with smart automated pairing,
              budget wishlists in ₹, and AI-powered gift recommendations.
            </p>
            <div className="cta-row">
              <button className="btn btn-red" onClick={newSquad}>
                + Create New Squad
              </button>
              <button className="btn btn-gold" onClick={() => setPage("join")}>
                🎫 Join with Invite Code
              </button>
              <button className="btn btn-ghost" onClick={() => setPage("dashboard")}>
                Open Dashboard →
              </button>
            </div>

            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-icon">🔗</div>
                <h3>No-Conflict Pairing</h3>
                <p>Backtracking algorithm ensures zero self-draws and respects exclusions automatically.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🏷️</div>
                <h3>Budget Wishlists in ₹</h3>
                <p>Set spending limits in INR, add custom wishlist notes, and keep gifting fair.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">✨</div>
                <h3>AI Gift Suggestions</h3>
                <p>Tailored budget-friendly ideas powered by AWS Strands Agents &amp; DynamoDB.</p>
              </div>
            </div>
          </section>
        )}

        {/* JOIN & RULES */}
        {page === "join" && (
          <div className="split-grid">
            <div className="panel">
              <h2>🎁 Join a Secret Santa Group</h2>
              <p className="panel-sub">Enter invite code, interests, and wishlist note to join.</p>
              <form onSubmit={handleJoin}>
                <label>Invite Code</label>
                <input value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} />

                <label>Your Name</label>
                <input
                  placeholder="e.g., Rahul Sharma"
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
                />

                <label>Wishlist Note (Optional)</label>
                <input
                  placeholder="e.g., Love dark coffee or minimal desk items"
                  value={joinNote}
                  onChange={(e) => setJoinNote(e.target.value)}
                />

                <label>Your Interests</label>
                <div className="tag-row">
                  {ALL_INTERESTS.map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      className={`tag-btn ${joinTags.includes(tag) ? "selected" : ""}`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <label>Exclude Partner (Optional)</label>
                <select value={joinExclude} onChange={(e) => setJoinExclude(e.target.value)}>
                  <option value="">No exclusion</option>
                  {members.map((m) => (
                    <option key={m.name} value={m.name}>
                      Don&apos;t match with {m.name}
                    </option>
                  ))}
                </select>

                {error && <div className="error-box">{error}</div>}
                <button type="submit" className="btn btn-gold btn-full">
                  Join Squad →
                </button>
              </form>
            </div>

            <div className="panel">
              <h2>Pairing Rules &amp; Exclusions</h2>
              <p className="panel-sub">Active configuration for {groupName}.</p>

              <div className="rule-card">
                <div>
                  <strong>No Self-Gifting</strong>
                  <div className="rule-desc">Participants can never draw their own name.</div>
                </div>
                <span className="status-badge">Always ON</span>
              </div>

              <div className="rule-card">
                <div>
                  <strong>Budget Cap: ₹{budget}</strong>
                  <div className="rule-desc">Fixed gifting limit across the squad.</div>
                </div>
                <span className="status-badge pending">Fixed</span>
              </div>

              <div className="rule-card">
                <div>
                  <strong>Custom Exclusions</strong>
                  <div className="rule-desc">
                    {members.filter((m) => m.exclude).length} exclusion rule(s) active.
                  </div>
                </div>
                <span className="status-badge">Active</span>
              </div>

              <div className="rule-card" style={{ borderColor: "rgba(245, 185, 66, 0.35)" }}>
                <div>
                  <strong>🔐 Secured with Amazon Cognito</strong>
                  <div className="rule-desc">Signed in: {user.email}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowAuth(true)}>
                  Switch
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <div className="split-grid">
            <div className="panel">
              <h2>🎄 {groupName}</h2>
              <div className="meta-row">
                <button className="gold-pill" onClick={copyCode} title="Click to copy">
                  Invite: {inviteCode} 📋
                </button>
                <span className="gold-pill">Budget: ₹{budget}</span>
                <span className={`status-badge ${pairings ? "" : "pending"}`}>
                  {pairings ? "Draw Completed" : "Draw Pending"}
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 115px", gap: "10px" }}>
                <div>
                  <label>Group Name</label>
                  <input value={groupName} onChange={(e) => setGroupName(e.target.value)} />
                </div>
                <div>
                  <label>Budget (₹)</label>
                  <input type="number" min="100" value={budget} onChange={(e) => setBudget(e.target.value)} />
                </div>
              </div>

              <label style={{ marginTop: "4px" }}>Squad Members ({members.length})</label>
              {members.map((m) => (
                <div className="member-item" key={m.name}>
                  <div className="member-left">
                    <div className="avatar">{m.name[0].toUpperCase()}</div>
                    <div>
                      <strong>{m.name}</strong>
                      <div className="mini-tags">
                        {m.interests.map((t) => (
                          <span className="mini-tag" key={t}>{t}</span>
                        ))}
                        {m.exclude && <span className="mini-tag exclude">Exclude: {m.exclude}</span>}
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="ready-text">Ready</span>
                    <button className="remove-link" onClick={() => removeMember(m.name)}>✕</button>
                  </div>
                </div>
              ))}

              {error && <div className="error-box">{error}</div>}
              <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                <button className="btn btn-ghost" onClick={() => setPage("join")}>
                  + Add
                </button>
                <button className="btn btn-red btn-full" onClick={handleDraw}>
                  🪄 {pairings ? "Re-run Draw" : "Run Secret Santa Draw"}
                </button>
              </div>
            </div>

            <div className="panel">
              <h2>✨ My Match Reveal</h2>
              {!pairings ? (
                <div className="mystery-box">
                  <div className="gift-bounce">🎁</div>
                  <h3>Draw Pending</h3>
                  <p className="panel-sub" style={{ marginTop: "8px" }}>
                    Left side se <strong>Run Secret Santa Draw</strong> click karo aur apna secret match unwrap karo!
                  </p>
                </div>
              ) : (
                <>
                  <label>Viewing as (Cognito user)</label>
                  <select
                    value={activeUser}
                    onChange={(e) => {
                      setActiveUser(e.target.value);
                      setRevealed(false);
                    }}
                  >
                    {members.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>

                  {!revealed ? (
                    <div className="mystery-box">
                      <div className="gift-bounce">🎁</div>
                      <h3 style={{ marginBottom: "14px" }}>Your Match is Ready!</h3>
                      <button className="btn btn-gold" onClick={() => setRevealed(true)}>
                        Tap to Reveal My Match ✨
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="reveal-banner">
                        <div className="reveal-kicker">✨ MATCH REVEALED</div>
                        <div className="reveal-headline">You are gifting to: {matchName} 🎁</div>
                        {matchObj?.note && (
                          <div style={{ fontSize: "0.86rem", marginBottom: "8px", opacity: 0.92 }}>
                            Wishlist note: &ldquo;{matchObj.note}&rdquo;
                          </div>
                        )}
                        <div className="mini-tags">
                          {(matchObj?.interests || []).map((t) => (
                            <span className="mini-tag" key={t}>{t}</span>
                          ))}
                          <span className="mini-tag">Budget: ₹{budget}</span>
                        </div>
                      </div>

                      <h3 style={{ fontSize: "0.98rem", marginBottom: "10px", color: "#fde68a" }}>
                        ✨ AI Gift Ideas Under ₹{budget}
                      </h3>
                      {ideas.map((item) => (
                        <div className="idea-card" key={item.title}>
                          <div>
                            <div className="idea-title">{item.title}</div>
                            <a
                              className="idea-link"
                              href={`https://www.amazon.in/s?k=${encodeURIComponent(item.title)}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View on Amazon.in ↗
                            </a>
                          </div>
                          <span className="price-pill">~₹{item.price}</span>
                        </div>
                      ))}

                      <button
                        className={`btn btn-full ${isBought ? "btn-ghost" : "btn-gold"}`}
                        style={{ marginTop: "8px" }}
                        onClick={toggleBought}
                      >
                        {isBought ? "✅ Marked as Bought!" : "Mark Gift as Bought"}
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <footer className="footer">
          Secret Santa, Sorted • AWS Amplify + Cognito + API Gateway + Lambda + DynamoDB + Strands Agents
        </footer>
      </main>

      {/* Sign In Modal */}
      {showAuth && (
        <div className="modal-backdrop" onClick={() => setShowAuth(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: "6px" }}>🔐 Sign In</h2>
            <p className="panel-sub">Cognito-ready user profile for Secret Santa, Sorted.</p>
            <form onSubmit={handleAuthSave}>
              <label>Display Name</label>
              <input value={authName} onChange={(e) => setAuthName(e.target.value)} />
              <label>Email</label>
              <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
              <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                <button type="button" className="btn btn-ghost btn-full" onClick={() => setShowAuth(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold btn-full">
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}