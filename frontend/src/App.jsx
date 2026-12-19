import { useEffect, useState } from "react";
import { solvePairing } from "./utils/santaLogic";
import { isSoundMuted, toggleSoundMute } from "./utils/uiSound";
import LucentNav from "./components/common/LucentNav";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import CreateGroup from "./pages/CreateGroup";
import GroupDetail from "./pages/GroupDetail";
import MySecretSanta from "./pages/MySecretSanta";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import {
  ExploreEvents,
  GiftTrackerPage,
  GiftMissions,
  Memories,
  Profile,
  HelpSupport,
} from "./pages/ExtraPages";
import WishlistForm from "./components/group/WishlistForm";
import GiftAssistant from "./components/gifts/GiftAssistant";
import AnonymousChat from "./components/chat/AnonymousChat";
import "./styles/lucent.css";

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

  const [page, setPage] = useState("overview");
  const [user, setUser] = useState(saved?.user || { name: "Himanshu", email: "host@college.edu" });
  const [group, setGroup] = useState(saved?.group || INITIAL_GROUP);
  const [members, setMembers] = useState(saved?.members || INITIAL_MEMBERS);
  const [pairings, setPairings] = useState(saved?.pairings || null);
  const [toast, setToast] = useState("");
  const [muted, setMuted] = useState(isSoundMuted());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, group, members, pairings }));
  }, [user, group, members, pairings]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const currentMember =
    members.find((m) => m.name.toLowerCase() === user.name.toLowerCase()) ||
    { name: user.name, role: "MEMBER", interests: [], note: "", exclude: "", wishlist: null };
  const isAdmin = currentMember?.role === "ADMIN";
  const canManageRoles = isAdmin || currentMember?.role === "CO_ADMIN";
  const myMatchName = pairings ? pairings[currentMember?.name] : null;
  const myMatchMember = members.find((m) => m.name === myMatchName) || null;

  const handleToggleMute = () => {
    const next = toggleSoundMute();
    setMuted(next);
    notify(next ? "UI sound muted" : "UI sound enabled");
  };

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
    setMembers([...members, { name, role: "MEMBER", interests: ["Tech"], note, exclude: "", wishlist: null }]);
    setPairings(null);
    notify(`${name} added to ${group.name}!`);
  };

  const handleRemoveMember = (name) => {
    setMembers(members.filter((m) => m.name !== name));
    setPairings(null);
    notify(`${name} removed.`);
  };

  const handleUpdateExclusion = (giver, blocked) => {
    setMembers((prev) => prev.map((m) => (m.name === giver ? { ...m, exclude: blocked } : m)));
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
        m.name === currentMember?.name ? { ...m, wishlist, note: wishlist.likes || m.note } : m
      )
    );
    notify("Advanced wishlist saved!");
  };

  return (
    <div className="lucent-shell">
      <div className="snow-layer" aria-hidden="true">
        {SNOWFLAKES.map((s) => (
          <span key={s.id} className="snowflake" style={{ left: s.left, fontSize: s.size, animationDuration: s.duration, animationDelay: s.delay }}>❄</span>
        ))}
      </div>

      {page === "home" ? (
        <main className="container lucent-page-enter">
          <LandingPage
            onCreateGroup={() => setPage("create")}
            onJoinGroup={() => setPage("groups")}
            onOpenDashboard={() => setPage("overview")}
          />
        </main>
      ) : (
        <div className="lucent-frame">
          <LucentNav
            page={page}
            onNavigate={setPage}
            isAdmin={isAdmin}
            user={user}
            muted={muted}
            onToggleMute={handleToggleMute}
          />

          <main key={page} className="lucent-page-enter">
            {page === "overview" && (
              <Dashboard
                user={user}
                group={group}
                members={members}
                pairings={pairings}
                onNavigate={setPage}
              />
            )}
            {page === "explore" && (
              <ExploreEvents onNotify={notify} />
            )}
            {page === "groups" && (
              <GroupDetail
                group={group}
                members={members}
                pairings={pairings}
                isAdmin={isAdmin}
                canManageRoles={canManageRoles}
                onAddMember={handleAddMember}
                onRemoveMember={handleRemoveMember}
                onToggleCoAdmin={handleToggleCoAdmin}
                onUpdateExclusion={handleUpdateExclusion}
                onRunDraw={handleDraw}
                onNotify={notify}
              />
            )}
            {page === "create" && (
              <CreateGroup onCreate={handleCreateGroup} onCancel={() => setPage("overview")} />
            )}
            {page === "wishlist" && (
              <WishlistForm
                key={currentMember?.name}
                initial={currentMember?.wishlist}
                onSave={handleSaveWishlist}
              />
            )}
            {page === "santa" && (
              <MySecretSanta
                group={group}
                currentMember={currentMember}
                matchMember={myMatchMember}
                isAdmin={isAdmin}
                pairings={pairings}
                onNotify={notify}
              />
            )}
            {page === "ai" && (
              <GiftAssistant budget={group.budget} currencySymbol={group.currencySymbol} />
            )}
            {page === "chat" && (
              <AnonymousChat group={group} user={user} />
            )}
            {page === "tracker" && (
              <GiftTrackerPage group={group} matchMember={myMatchMember} onNotify={notify} />
            )}
            {page === "missions" && (
              <GiftMissions onNotify={notify} />
            )}
            {page === "memories" && (
              <Memories />
            )}
            {page === "notifications" && (
              <Notifications items={INITIAL_NOTIFICATIONS} />
            )}
            {page === "profile" && (
              <Profile user={user} onSaveUser={setUser} onNotify={notify} />
            )}
            {page === "settings" && (
              <Settings user={user} onSaveUser={setUser} onNotify={notify} />
            )}
            {page === "help" && (
              <HelpSupport onNotify={notify} />
            )}
            {page === "admin" && isAdmin && (
              <AdminDashboard
                currentUser={user}
                group={group}
                members={members}
                pairings={pairings}
                onNotify={notify}
              />
            )}
          </main>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
