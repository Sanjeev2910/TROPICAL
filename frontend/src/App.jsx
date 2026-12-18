import { useState } from "react";

const ALL_INTERESTS = ["Tech", "Coffee", "Chai", "Books", "Music", "Gaming", "Travel", "Art"];

function solvePairing(members) {
  const ids = members.map((m) => m.name);
  if (ids.length < 3) return null;

  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
  const givers = shuffle(ids);
  const used = new Set();
  const result = {};

  function backtrack(idx) {
    if (idx === givers.length) return true;
    const giver = givers[idx];
    const obj = members.find((m) => m.name === giver);
    const blocked = new Set([giver, ...(obj?.exclude ? [obj.exclude] : [])]);
    const candidates = shuffle(ids.filter((id) => !used.has(id) && !blocked.has(id)));

    for (const receiver of candidates) {
      result[giver] = receiver;
      used.add(receiver);
      if (backtrack(idx + 1)) return true;
      used.delete(receiver);
      delete result[giver];
    }
    return false;
  }

  return backtrack(0) ? result : null;
}

function getGiftIdeas(interests, budget) {
  const list = (interests || []).map((i) => i.toLowerCase());
  const ideas = [
    { title: "Thermal Stainless Coffee Mug (350ml)", tag: "Coffee Lover", price: Math.min(budget, 399) },
    { title: "Custom Desk Mat & Cable Organizer", tag: "Tech / Study", price: Math.min(budget, 450) },
    { title: "Handcrafted Ceramic Chai Kulhads (Set of 2)", tag: "Chai & Festive", price: Math.min(budget, 350) },
  ];

  if (list.includes("books") || list.includes("art")) {
    ideas[1] = { title: "Hardcover Journal + Clip-on Reading Light", tag: "Books & Art", price: Math.min(budget, 480) };
  }
  if (list.includes("music") || list.includes("gaming")) {
    ideas[2] = { title: "RGB Cable Organizer + Sticker Pack", tag: "Music / Gaming", price: Math.min(budget, 349) };
  }
  return ideas;
}

export default function App() {
  const [page, setPage] = useState("home"); // home | join | dashboard
  const [groupName, setGroupName] = useState("Winter Hostel Squad 2026");
  const [inviteCode, setInviteCode] = useState("SNOW26");
  const [budget, setBudget] = useState(500);

  const [members, setMembers] = useState([
    { name: "Himanshu", interests: ["Tech", "Coffee"], exclude: "Sanjeev" },
    { name: "Sanjeev", interests: ["Gaming", "Books"], exclude: "Himanshu" },
    { name: "Aman", interests: ["Music", "Travel"], exclude: "" },
    { name: "Priya", interests: ["Art", "Chai"], exclude: "" },
  ]);

  const [joinName, setJoinName] = useState("");
  const [joinTags, setJoinTags] = useState(["Tech", "Coffee"]);
  const [joinExclude, setJoinExclude] = useState("");

  const [pairings, setPairings] = useState(null);
  const [activeUser, setActiveUser] = useState("Himanshu");
  const [revealed, setRevealed] = useState(false);
  const [bought, setBought] = useState(false);
  const [error, setError] = useState("");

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
    setMembers([...members, { name, interests: joinTags, exclude: joinExclude }]);
    setJoinName("");
    setJoinExclude("");
    setError("");
    setPairings(null);
    setRevealed(false);
    setPage("dashboard");
  };

  const removeMember = (name) => {
    setMembers(members.filter((m) => m.name !== name));
    setPairings(null);
    setRevealed(false);
  };

  const handleDraw = () => {
    const res = solvePairing(members);
    if (!res) {
      setError("Valid pairing nahi bani! Kam se kam 3 members rakho ya exclusion hatao.");
      return;
    }
    setError("");
    setPairings(res);
    setRevealed(false);
    setBought(false);
    setActiveUser(members[0].name);
  };

  const matchName = pairings ? pairings[activeUser] : null;
  const matchObj = members.find((m) => m.name === matchName);
  const ideas = matchObj ? getGiftIdeas(matchObj.interests, Number(budget)) : [];

  return (
    <div>
      {/* Top Navbar */}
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
        <div className="nav-user">🎅 Himanshu (Host)</div>
      </nav>

      <main className="container">
        {/* PAGE 1: WELCOME / HOME */}
        {page === "home" && (
          <section className="hero">
            <div className="pill-badge">✨ WeMakeDevs × AWS Winter Hacks</div>
            <h1>Secret Santa, Sorted</h1>
            <p>
              Hassle-free festive gift exchanges with smart automated pairing,
              budget wishlists in ₹, and AI-powered gift recommendations.
            </p>
            <div className="cta-row">
              <button className="btn btn-red" onClick={() => setPage("dashboard")}>
                + Create / Open Squad
              </button>
              <button className="btn btn-gold" onClick={() => setPage("join")}>
                🎫 Join with Invite Code
              </button>
            </div>

            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-icon">🔗</div>
                <h3>No-Conflict Pairing</h3>
                <p>Smart backtracking algorithm ensures zero self-draws and respects exclusions automatically.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🏷️</div>
                <h3>Budget Wishlists in ₹</h3>
                <p>Set spending limits in INR, add interests, and keep every festive exchange fair and fun.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">✨</div>
                <h3>AI Gift Suggestions</h3>
                <p>Budget-friendly ideas tailored to your match&apos;s interests, powered by AWS Strands Agents.</p>
              </div>
            </div>
          </section>
        )}

        {/* PAGE 2: JOIN & RULES */}
        {page === "join" && (
          <div className="split-grid">
            <div className="panel">
              <h2>🎁 Join a Secret Santa Group</h2>
              <p className="panel-sub">Enter invite code and your interests to join the squad.</p>
              <form onSubmit={handleJoin}>
                <label>Invite Code</label>
                <input value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} />

                <label>Your Name</label>
                <input
                  placeholder="e.g., Rahul Sharma"
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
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
                  <div className="rule-title">No Self-Gifting</div>
                  <div className="rule-desc">Participants can never be assigned to themselves.</div>
                </div>
                <span className="status-on">🔒 Always ON</span>
              </div>

              <div className="rule-card">
                <div>
                  <div className="rule-title">Budget Cap: ₹{budget}</div>
                  <div className="rule-desc">Fixed gifting limit for the entire squad.</div>
                </div>
                <span className="status-on">Fixed Limit</span>
              </div>

              <div className="rule-card">
                <div>
                  <div className="rule-title">Exclusions Active</div>
                  <div className="rule-desc">
                    {members.filter((m) => m.exclude).length} custom exclusion rule(s) applied.
                  </div>
                </div>
                <span className="status-on">Active</span>
              </div>

              <div className="cognito-box">
                <span>🔐 Secured with Amazon Cognito</span>
                <span className="ready-text">JWT Ready</span>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 3: DASHBOARD & REVEAL */}
        {page === "dashboard" && (
          <div className="split-grid">
            {/* Left: Squad */}
            <div className="panel">
              <h2>🎄 {groupName}</h2>
              <div className="meta-row">
                <span className="gold-pill">Invite Code: {inviteCode}</span>
                <span className="gold-pill">Budget: ₹{budget}</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: "10px" }}>
                <div>
                  <label>Group Name</label>
                  <input value={groupName} onChange={(e) => setGroupName(e.target.value)} />
                </div>
                <div>
                  <label>Budget (₹)</label>
                  <input type="number" min="100" value={budget} onChange={(e) => setBudget(e.target.value)} />
                </div>
              </div>

              <label style={{ marginTop: "6px" }}>Squad Members ({members.length})</label>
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
                  🪄 Run Secret Santa Draw
                </button>
              </div>
            </div>

            {/* Right: Match Reveal & AI Ideas */}
            <div className="panel">
              <h2>✨ My Match Reveal</h2>
              {!pairings ? (
                <div className="mystery-box">
                  <div className="gift-emoji">🎁</div>
                  <h3>Draw Pending</h3>
                  <p className="panel-sub" style={{ marginTop: "8px" }}>
                    Left side se <strong>Run Secret Santa Draw</strong> click karo, phir apna secret match unwrap karo!
                  </p>
                </div>
              ) : (
                <>
                  <label>Viewing as</label>
                  <select
                    value={activeUser}
                    onChange={(e) => {
                      setActiveUser(e.target.value);
                      setRevealed(false);
                      setBought(false);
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
                      <div className="gift-emoji">🎁</div>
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
                        <div className="mini-tags">
                          {(matchObj?.interests || []).map((t) => (
                            <span className="mini-tag" key={t}>{t}</span>
                          ))}
                          <span className="mini-tag">Budget: ₹{budget}</span>
                        </div>
                      </div>

                      <h3 style={{ fontSize: "1rem", marginBottom: "10px", color: "#fde68a" }}>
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
                        className={`btn btn-full ${bought ? "btn-ghost" : "btn-gold"}`}
                        style={{ marginTop: "8px" }}
                        onClick={() => setBought(!bought)}
                      >
                        {bought ? "✅ Marked as Bought!" : "Mark Gift as Bought"}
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
    </div>
  );
}