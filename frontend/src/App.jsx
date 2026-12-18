import { useEffect, useState } from "react";
import { solvePairing } from "./utils/santaLogic";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import CreateGroup from "./pages/CreateGroup";
import GroupDetail from "./pages/GroupDetail";
import MySecretSanta from "./pages/MySecretSanta";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Sidebar from "./components/common/Sidebar";
import WishlistForm from "./components/group/WishlistForm";
import GiftAssistant from "./components/gifts/GiftAssistant";
import AnonymousChat from "./components/chat/AnonymousChat";

const STORAGE_KEY = "secret_santa_emerald_v5";

const INITIAL_GROUP = {
  group_id: "grp-elf-2026",
  name: "Elf Squad",
  eventType: "IN_PERSON",
  description: "Fun winter Secret Santa gift exchange for our squad!",
  visibility: "PRIVATE",
  budget: 500,
  currency: "INR",
  currencySymbol: "₹",
  exchangeDate: "2026-12-24",
  inviteCode: "SNOW26",
};

const INITIAL_MEMBERS = [
  { name: "Himanshu", role: "ADMIN", interests: ["Tech", "Coffee"], note: "Surprise me!", exclude: "Sanjeev", wishlist: null },
  { name: "Sanjeev", role: "CO_ADMIN", interests: ["Gaming", "Books"], note: "Desk gadgets", exclude: "Himanshu", wishlist: null },
  { name: "Aman", role: "MEMBER", interests: ["Music", "Travel"], note: "Warm scarf or beanie", exclude: "", wishlist: null },
  { name: "Priya", role: "MEMBER", interests: ["Art", "Chai"], note: "Ceramic mug or kulhads", exclude: "", wishlist: null },
];

const INITIAL_NOTIFICATIONS = [
  { text: "Aman joined Elf Squad using QR code SNOW26", time: "1h ago" },
  { text: "Priya updated her Advanced Wishlist", time: "2h ago" },
  { text: "Exchange date reminder: Dec 24, 2026", time: "Today" },
];

const SNOWFLAKES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.2) % 100}%`,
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

  const [page, setPage] = useState("overview"); // home | overview | groups | create | wishlist | santa | ai | chat | notifications | settings
  const [user, setUser] = useState(saved?.user || { name: "Himanshu", email: "host@college.edu" });
  const [group, setGroup] = useState(saved?.group || INITIAL_GROUP);
  const [members, setMembers] = useState(saved?.members || INITIAL_MEMBERS);
  const [pairings, setPairings] = useState(saved?.pairings || null);
  const [toast, setToast] = useState("");

  // Auth Modal
  const [showAuth, setShowAuth] = useState(false);
  const [authName, setAuthName] = useState(user.name);
  const [authEmail, setAuthEmail] = useState(user.email);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, group, members, pairings })
    );
  }, [user, group, members, pairings]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const currentMember =
    members.find((m) => m.name.toLowerCase() === user.name.toLowerCase()) || members[0];
  const isAdmin = currentMember?.role === "ADMIN";
  const canManageRoles = isAdmin || currentMember?.role === "CO_ADMIN";
  const myMatchName = pairings ? pairings[currentMember?.name] : null;
  const myMatchMember = members.find((m) => m.name === myMatchName) || members[0];

  const handleCreateGroup = (newGroup) => {
    setGroup(newGroup);
    setPairings(null);
    setPage("groups");
    notify(`Group "${newGroup.name}" created (${newGroup.visibility})!`);
  };

  const handleToggleCoAdmin = (memberName) => {
    if (!canManageRoles) return notify("Only Admin or Co-Admin can manage roles.");
    setMembers((prev) =>
      prev.map((m) => {
        if (m.name !== memberName || m.role === "ADMIN") return m;
        const nextRole = m.role === "CO_ADMIN" ? "MEMBER" : "CO_ADMIN";
        notify(`${memberName} is now ${nextRole === "CO_ADMIN" ? "Co-Admin ⭐" : "Member"}`);
        return { ...m, role: nextRole };
      })
    );
  };

  const handleAddMember = ({ name, note }) => {
    if (members.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
      notify("Member already in group.");
      return;
    }
    setMembers([
      ...members,
      { name, role: "MEMBER", interests: ["Tech"], note, exclude: "", wishlist: null },
    ]);
    setPairings(null);
    notify(`${name} added to ${group.name}!`);
  };

  const handleRemoveMember = (name) => {
    setMembers(members.filter((m) => m.name !== name));
    setPairings(null);
    notify(`${name} removed.`);
  };

  const handleUpdateExclusion = (giver, blocked) => {
    setMembers((prev) =>
      prev.map((m) => (m.name === giver ? { ...m, exclude: blocked } : m))
    );
    setPairings(null);
    notify(`Excluded: ${giver} ✕ ${blocked}`);
  };

  const handleDraw = () => {
    const res = solvePairing(members);
    if (!res) {
      notify("Need at least 3 members and compatible exclusions.");
      return;
    }
    setPairings(res);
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
    setShowAuth(false);
    notify(`Signed in as ${nextName}`);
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

      <main className="container">
        {page === "home" ? (
          <LandingPage
            onCreateGroup={() => setPage("create")}
            onJoinGroup={() => setPage("overview")}
            onOpenAI={() => setPage("ai")}
            onLogin={() => setShowAuth(true)}
          />
        ) : (
          <div className="dash-shell">
            <Sidebar
              active={page}
              onSelect={(id) => setPage(id)}
              onGoHome={() => setPage("home")}
            />

            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
                <button className="user-pill" onClick={() => setShowAuth(true)}>
                  {isAdmin ? "👑" : "🎅"} {user.name} ({currentMember?.role || "MEMBER"})
                </button>
              </div>

              {page === "overview" && (
                <Dashboard
                  user={user}
                  group={group}
                  pairings={pairings}
                  onNavigate={(id) => setPage(id)}
                  onCreateGroup={() => setPage("create")}
                />
              )}

              {page === "create" && (
                <CreateGroup currentUser={user} onCreate={handleCreateGroup} />
              )}

              {page === "groups" && (
                <GroupDetail
                  group={group}
                  members={members}
                  pairings={pairings}
                  canManageRoles={canManageRoles}
                  onToggleCoAdmin={handleToggleCoAdmin}
                  onRemoveMember={handleRemoveMember}
                  onAddMember={handleAddMember}
                  onUpdateExclusion={handleUpdateExclusion}
                  onRunDraw={handleDraw}
                  onOpenReveal={() => setPage("santa")}
                />
              )}

              {page === "wishlist" && (
                <WishlistForm
                  initialData={currentMember?.wishlist || {}}
                  onSave={handleSaveWishlist}
                />
              )}

              {page === "santa" && (
                <MySecretSanta
                  currentUser={user}
                  isAdmin={isAdmin}
                  group={group}
                  members={members}
                  pairings={pairings}
                  onGoToGroups={() => setPage("groups")}
                />
              )}

              {page === "ai" && (
                <GiftAssistant matchMember={myMatchMember} budget={group.budget} />
              )}

              {page === "chat" && <AnonymousChat />}

              {page === "notifications" && (
                <Notifications items={INITIAL_NOTIFICATIONS} />
              )}

              {page === "settings" && <Settings />}
            </div>
          </div>
        )}
      </main>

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
                <button type="button" className="btn btn-ghost btn-full" onClick={() => setShowAuth(false)}>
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