import { useEffect, useState } from "react";
import { getGiftIdeas, solvePairing } from "./utils/santaLogic";
import InviteCode from "./components/group/InviteCode";
import MemberList from "./components/group/MemberList";
import WishlistForm from "./components/group/WishlistForm";
import GiftReveal from "./components/gifts/GiftReveal";
import CreateGroup from "./pages/CreateGroup";
import AnonymousChat from "./components/chat/AnonymousChat";

const STORAGE_KEY = "secret_santa_emerald_v2";
const ALL_INTERESTS = ["Tech", "Coffee", "Chai", "Books", "Music", "Gaming", "Travel", "Art"];

const INITIAL_GROUP = {
  group_id: "grp-elf-2026",
  name: "Elf Squad",
  visibility: "PRIVATE",
  budget: 500,
  exchangeDate: "2026-12-24",
  inviteCode: "SNOW26",
};

const INITIAL_MEMBERS = [
  {
    name: "Himanshu",
    role: "ADMIN",
    interests: ["Tech", "Coffee"],
    note: "Surprise me!",
    exclude: "Sanjeev",
    wishlist: null,
  },
  {
    name: "Sanjeev",
    role: "CO_ADMIN",
    interests: ["Gaming", "Books"],
    note: "Desk gadgets",
    exclude: "Himanshu",
    wishlist: null,
  },
  {
    name: "Aman",
    role: "MEMBER",
    interests: ["Music", "Travel"],
    note: "Warm scarf or beanie",
    exclude: "",
    wishlist: null,
  },
  {
    name: "Priya",
    role: "MEMBER",
    interests: ["Art", "Chai"],
    note: "Ceramic mug or kulhads",
    exclude: "",
    wishlist: null,
  },
];

const SNOWFLAKES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 6.3) % 100}%`,
  duration: `${9 + (i % 5) * 2.2}s`,
  delay: `${(i % 4) * -2}s`,
  size: `${10 + (i % 3) * 4}px`,
}));

export default function App() {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  })();

  const [page, setPage] = useState("home"); // home | create | dashboard | wishlist | chat
  const [user, setUser] = useState(saved?.user || { name: "Himanshu", email: "host@college.edu" });
  const [group, setGroup] = useState(saved?.group || INITIAL_GROUP);
  const [members, setMembers] = useState(saved?.members || INITIAL_MEMBERS);
  const [pairings, setPairings] = useState(saved?.pairings || null);
  const [boughtMap, setBoughtMap] = useState(saved?.boughtMap || {});

  const [activeUser, setActiveUser] = useState(saved?.user?.name || members[0]?.name || "Himanshu");
  const [revealed, setRevealed] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  // Add Member inputs
  const [newName, setNewName] = useState("");
  const [newTags, setNewTags] = useState(["Tech", "Coffee"]);
  const [newNote, setNewNote] = useState("");

  // Auth Modal
  const [showAuth, setShowAuth] = useState(false);
  const [authName, setAuthName] = useState(user.name);
  const [authEmail, setAuthEmail] = useState(user.email);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, group, members, pairings, boughtMap })
    );
  }, [user, group, members, pairings, boughtMap]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const currentMember =
    members.find((m) => m.name.toLowerCase() === user.name.toLowerCase()) || members[0];
  const isAdmin = currentMember?.role === "ADMIN";
  const canManageRoles = isAdmin || currentMember?.role === "CO_ADMIN";

  const effectiveViewer = isAdmin ? activeUser : currentMember?.name || user.name;
  const matchName = pairings ? pairings[effectiveViewer] : null;
  const matchObj = members.find((m) => m.name === matchName);
  const ideas = matchObj
    ? getGiftIdeas(matchObj.interests, group.budget, matchObj.wishlist?.likes || matchObj.note)
    : [];
  const isBought = Boolean(boughtMap[effectiveViewer]);

  const handleCreateGroup = (newGroup) => {
    setGroup(newGroup);
    setPairings(null);
    setBoughtMap({});
    setRevealed(false);
    setPage("dashboard");
    notify(`Group "${newGroup.name}" created (${newGroup.visibility})!`);
  };

  const handleToggleCoAdmin = (memberName) => {
    if (!canManageRoles) {
      notify("Only Admin or Co-Admin can manage roles.");
      return;
    }
    setMembers((prev) =>
      prev.map((m) => {
        if (m.name !== memberName || m.role === "ADMIN") return m;
        const nextRole = m.role === "CO_ADMIN" ? "MEMBER" : "CO_ADMIN";
        notify(`${memberName} is now ${nextRole === "CO_ADMIN" ? "Co-Admin ⭐" : "Member"}`);
        return { ...m, role: nextRole };
      })
    );
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return setError("Enter member name first.");
    if (members.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) {
      return setError("Member already in group.");
    }
    setMembers([
      ...members,
      {
        name: trimmed,
        role: "MEMBER",
        interests: newTags,
        note: newNote.trim(),
        exclude: "",
        wishlist: null,
      },
    ]);
    setNewName("");
    setNewNote("");
    setError("");
    setPairings(null);
    setRevealed(false);
    notify(`${trimmed} joined ${group.name}!`);
  };

  const handleRemoveMember = (name) => {
    setMembers(members.filter((m) => m.name !== name));
    setPairings(null);
    setRevealed(false);
    notify(`${name} removed.`);
  };

  const handleDraw = () => {
    const res = solvePairing(members);
    if (!res) {
      setError("Need at least 3 members and compatible exclusions.");
      return;
    }
    setError("");
    setPairings(res);
    setBoughtMap({});
    setRevealed(false);
    setActiveUser(currentMember?.name || members[0].name);
    notify("Secret Santa draw completed!");
  };

  const handleSaveWishlist = (wishlist) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.name === currentMember?.name
          ? { ...m, wishlist, note: wishlist.likes || m.note }
          : m
      )
    );
    notify("Advanced wishlist saved!");
  };

  const handleAuthSave = (e) => {
    e.preventDefault();
    const nextName = authName.trim();
    const nextEmail = authEmail.trim();
    if (!nextName || !nextEmail) return;
    setUser({ name: nextName, email: nextEmail });
    setActiveUser(nextName);
    setRevealed(false);
    setShowAuth(false);
    notify(`Signed in as ${nextName}`);
  };

  const toggleTag = (tag) => {
    setNewTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  return (
    <div className="app-shell">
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
          🎁 Secret Santa, Sorted
        </div>
        <div className="nav-links">
          {[
            ["home", "Home"],
            ["create", "Create Group"],
            ["dashboard", "Dashboard"],
            ["wishlist", "Wishlist"],
            ["chat", "Anonymous Chat"],
          ].map(([id, label]) => (
            <button
              key={id}
              className={`nav-btn ${page === id ? "active" : ""}`}
              onClick={() => setPage(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="user-pill" onClick={() => setShowAuth(true)}>
          {isAdmin ? "👑" : "🎅"} {user.name}
        </button>
      </nav>

      <main className="container">
        {/* HOME */}
        {page === "home" && (
          <section className="hero">
            <div className="pill-badge">✨ WeMakeDevs × AWS Winter Hacks</div>
            <h1>Secret Santa, Sorted</h1>
            <p>
              Private &amp; public festive groups, QR invites, Admin/Co-Admin roles,
              advanced wishlists, scratch-to-reveal magic, and AI gift ideas in ₹.
            </p>
            <div className="cta-row">
              <button className="btn btn-gold" onClick={() => setPage("create")}>
                ✨ Let the Magic Begin
              </button>
              <button className="btn btn-ghost" onClick={() => setPage("dashboard")}>
                Open {group.name} →
              </button>
            </div>
            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-icon">👑</div>
                <h3>Smart Group Roles</h3>
                <p>Private/public groups, budget ₹, exchange date, Admin &amp; Co-Admin controls.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🎁</div>
                <h3>Advanced Wishlist</h3>
                <p>Product URLs, Must-Have / Surprise tags, likes, dislikes, colours &amp; already owned.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">✨</div>
                <h3>Interactive Reveal</h3>
                <p>Animated gift box, 3-2-1 countdown, scratch foil, confetti &amp; privacy protection.</p>
              </div>
            </div>
          </section>
        )}

        {/* CREATE GROUP */}
        {page === "create" && <CreateGroup currentUser={user} onCreate={handleCreateGroup} />}

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <div className="split-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {/* Group + Members + Roles */}
              <div className="emerald-card">
                <h2 className="gold-title">🎄 {group.name}</h2>
                <div className="meta-row">
                  <span className="status-badge">
                    {group.visibility === "PUBLIC" ? "🌍 Public" : "🔒 Private"}
                  </span>
                  <span className="gold-pill">Budget: ₹{group.budget}</span>
                  <span className="status-badge pending">📅 {group.exchangeDate}</span>
                </div>

                <MemberList
                  members={members}
                  exchangeDate={group.exchangeDate}
                  canManageRoles={canManageRoles}
                  onToggleCoAdmin={handleToggleCoAdmin}
                  onRemove={canManageRoles ? handleRemoveMember : undefined}
                />

                <form onSubmit={handleAddMember} style={{ marginTop: "14px" }}>
                  <label>Add Participant</label>
                  <input
                    placeholder="Friend's name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                  <input
                    placeholder="Wishlist hint (optional)"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                  <div className="tag-row">
                    {ALL_INTERESTS.map((t) => (
                      <button
                        type="button"
                        key={t}
                        className={`tag-btn ${newTags.includes(t) ? "selected" : ""}`}
                        onClick={() => toggleTag(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  {error && <div className="error-box">{error}</div>}
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button type="submit" className="btn btn-ghost">+ Add</button>
                    <button type="button" className="btn btn-gold btn-full" onClick={handleDraw}>
                      🪄 {pairings ? "Re-run Draw" : "Run Secret Santa Draw"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Interactive Gift Reveal */}
              <div className="emerald-card">
                <h2 className="gold-title">✨ Interactive Gift Reveal</h2>
                {!pairings ? (
                  <div className="mystery-box">
                    <div className="gift-bounce">🎁</div>
                    <h3>Draw Pending</h3>
                    <p className="panel-sub" style={{ marginTop: "6px" }}>
                      Click <strong>Run Secret Santa Draw</strong> above to unlock countdown &amp; scratch reveal!
                    </p>
                  </div>
                ) : (
                  <>
                    {isAdmin && (
                      <>
                        <label>Admin Privacy Switcher (Authorized Admin Only)</label>
                        <select
                          value={activeUser}
                          onChange={(e) => {
                            setActiveUser(e.target.value);
                            setRevealed(false);
                          }}
                        >
                          {members.map((m) => (
                            <option key={m.name} value={m.name}>
                              {m.name} ({m.role})
                            </option>
                          ))}
                        </select>
                      </>
                    )}

                    <GiftReveal
                      key={`${effectiveViewer}-${matchName}`}
                      matchName={matchName}
                      wishlistNote={matchObj?.wishlist?.likes || matchObj?.note}
                      isAdmin={isAdmin}
                      onRevealed={() => setRevealed(true)}
                    />

                    {revealed && (
                      <div style={{ marginTop: "16px" }}>
                        {matchObj?.wishlist?.alreadyOwned && (
                          <div className="rule-card" style={{ borderColor: "rgba(252,165,165,0.45)" }}>
                            <div>
                              <strong>Already Owns (Avoid buying):</strong>
                              <div className="rule-desc">{matchObj.wishlist.alreadyOwned}</div>
                            </div>
                          </div>
                        )}

                        <h3 style={{ fontSize: "0.96rem", margin: "12px 0 8px", color: "#fde68a" }}>
                          ✨ AI Gift Ideas Under ₹{group.budget}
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
                          onClick={() =>
                            setBoughtMap((p) => ({ ...p, [effectiveViewer]: !p[effectiveViewer] }))
                          }
                        >
                          {isBought ? "✅ Marked as Bought!" : "Mark Gift as Bought"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Right Column: Live QR Invite */}
            <div>
              <InviteCode code={group.inviteCode} groupName={group.name} />
            </div>
          </div>
        )}

        {/* ADVANCED WISHLIST */}
        {page === "wishlist" && (
          <div style={{ maxWidth: "760px", margin: "20px auto" }}>
            <WishlistForm
              initialData={currentMember?.wishlist || {}}
              onSave={handleSaveWishlist}
            />
          </div>
        )}

        {/* ANONYMOUS CHAT */}
        {page === "chat" && (
          <div style={{ maxWidth: "640px", margin: "20px auto" }}>
            <AnonymousChat />
          </div>
        )}

        <footer className="footer">
          Secret Santa, Sorted • AWS Amplify + Cognito + Lambda + DynamoDB + Strands Agents
        </footer>
      </main>

      {/* Sign In Modal */}
      {showAuth && (
        <div className="modal-backdrop" onClick={() => setShowAuth(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="gold-title">🔐 Sign In / Switch User</h2>
            <p className="panel-sub">Try switching between Admin (Himanshu) and Member (Aman).</p>
            <form onSubmit={handleAuthSave}>
              <label>Display Name</label>
              <input value={authName} onChange={(e) => setAuthName(e.target.value)} />
              <label>Email</label>
              <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  onClick={() => setShowAuth(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold btn-full">
                  Save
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