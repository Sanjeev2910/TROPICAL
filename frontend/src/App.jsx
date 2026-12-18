import { useEffect, useState } from "react";
import { api, isApiConfigured } from "./services/api";
import { getCurrentUser, signInLocal } from "./services/auth";
import { formatNotification } from "./services/notifications";
import { solvePairing } from "./utils/santaLogic";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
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
  const [user, setUser] = useState(
    saved?.user || getCurrentUser() || { name: "Himanshu", email: "host@college.edu" }
  );
  const [group, setGroup] = useState(saved?.group || INITIAL_GROUP);
  const [members, setMembers] = useState(saved?.members || INITIAL_MEMBERS);
  const [pairings, setPairings] = useState(saved?.pairings || null);
  const [notifications, setNotifications] = useState(
    Array.isArray(saved?.notifications) ? saved.notifications : INITIAL_NOTIFICATIONS
  );
  const [unreadMessages, setUnreadMessages] = useState(
    typeof saved?.unreadMessages === "number" ? saved.unreadMessages : 1
  );
  const [toast, setToast] = useState("");
  const [aiAutoPrompt, setAiAutoPrompt] = useState("");

  // Auth Modal ("login" | "register")
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, group, members, pairings, notifications, unreadMessages })
    );
  }, [user, group, members, pairings, notifications, unreadMessages]);

  const navigateTo = (id) => {
    setPage(id);
    if (id === "chat") {
      setUnreadMessages(0);
    }
  };

  const notify = (msg, recordActivity = false) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
    if (recordActivity) {
      setNotifications((prev) => [formatNotification(msg), ...prev].slice(0, 25));
    }
  };

  const currentMember =
    members.find((m) => m.name.toLowerCase() === user.name.toLowerCase()) || members[0];
  const isAdmin = currentMember?.role === "ADMIN";
  const canManageRoles = isAdmin || currentMember?.role === "CO_ADMIN";
  const myMatchName = pairings ? pairings[currentMember?.name] : null;
  const myMatchMember = members.find((m) => m.name === myMatchName) || members[0];

  const handleCreateGroup = async (newGroup) => {
    let created = newGroup;
    if (isApiConfigured) {
      try {
        const res = await api.createGroup({
          group_name: newGroup.name,
          visibility: newGroup.visibility,
          budget_inr: newGroup.budget,
          exchange_date: newGroup.exchangeDate,
          admin_name: user.name,
          interests: currentMember?.interests || [],
        });
        created = {
          ...newGroup,
          group_id: res.group_id,
          inviteCode: res.invite_code,
        };
      } catch (err) {
        notify(`Saved locally (${err.message})`);
      }
    }
    setGroup(created);
    setPairings(null);
    setPage("groups");
    notify(`Group "${created.name}" created (${created.visibility})!`, true);
  };

  const handleJoinGroup = async (inviteCode) => {
    if (isApiConfigured) {
      try {
        const res = await api.joinGroup({
          invite_code: inviteCode,
          name: user.name,
          interests: currentMember?.interests || [],
        });
        setGroup((prev) => ({
          ...prev,
          group_id: res.group_id,
          name: res.group_name || prev.name,
          budget: res.budget_inr || prev.budget,
          exchangeDate: res.exchange_date || prev.exchangeDate,
          inviteCode: res.invite_code || inviteCode,
        }));
        setPairings(null);
        setPage("groups");
        notify(res.message || `Joined group ${inviteCode}!`, true);
        return;
      } catch (err) {
        notify(err.message);
        return;
      }
    }

    if (inviteCode === (group.inviteCode || "SNOW26").toUpperCase()) {
      setPage("groups");
      notify(`Opened ${group.name} (${inviteCode})!`, true);
    } else {
      notify(`Invite code "${inviteCode}" not found in local mode.`);
    }
  };

  // Auto-handle /?join=CODE invite links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("join")?.trim().toUpperCase();
    if (!code) return;
    window.history.replaceState({}, "", window.location.pathname);
    const timer = setTimeout(() => {
      handleJoinGroup(code);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleCoAdmin = (memberName) => {
    if (!canManageRoles) return notify("Only Admin or Co-Admin can manage roles.");
    setMembers((prev) =>
      prev.map((m) => {
        if (m.name !== memberName || m.role === "ADMIN") return m;
        const nextRole = m.role === "CO_ADMIN" ? "MEMBER" : "CO_ADMIN";
        notify(`${memberName} is now ${nextRole === "CO_ADMIN" ? "Co-Admin ⭐" : "Member"}`, true);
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
    notify(`${name} added to ${group.name}!`, true);
  };

  const handleRemoveMember = (name) => {
    setMembers(members.filter((m) => m.name !== name));
    setPairings(null);
    notify(`${name} removed.`, true);
  };

  const handleUpdateExclusion = (giver, blocked) => {
    setMembers((prev) =>
      prev.map((m) => (m.name === giver ? { ...m, exclude: blocked } : m))
    );
    setPairings(null);
    notify(`Excluded: ${giver} ✕ ${blocked}`, true);
  };

  const handleDraw = async () => {
    if (isApiConfigured) {
      try {
        await api.runDraw(group.group_id);
        const match = await api.getMyMatch(group.group_id);
        setPairings({ [currentMember?.name || user.name]: match.receiver_name });
        notify("Secret Santa draw completed!", true);
        return;
      } catch (err) {
        notify(err.message);
        return;
      }
    }

    const res = solvePairing(members);
    if (!res) {
      notify("Need at least 3 members and compatible exclusions.");
      return;
    }
    setPairings(res);
    notify("Secret Santa draw completed!", true);
  };

  const handleSaveWishlist = async (wishlist) => {
    if (isApiConfigured) {
      try {
        await api.saveWishlist(group.group_id, {
          wishlist,
          wishlist_note: wishlist.likes || "",
          interests: currentMember?.interests || [],
        });
      } catch (err) {
        notify(`Saved locally (${err.message})`);
      }
    }

    setMembers((prev) =>
      prev.map((m) =>
        m.name === currentMember?.name
          ? { ...m, wishlist, note: wishlist.likes || m.note }
          : m
      )
    );
    notify("Advanced wishlist saved!", true);
  };

  const handleAskAIForMatch = (receiver) => {
    const hints = [
      ...(receiver?.interests || []),
      receiver?.wishlist?.likes || receiver?.note || "",
    ]
      .filter(Boolean)
      .join(", ");
    const prompt = `gift for friend who likes ${hints || "fun festive surprises"} under ${group.budget || 500}rs`;
    setAiAutoPrompt(prompt);
    navigateTo("ai");
  };
  const handleLogin = ({ name, email }) => {
    const nextUser = signInLocal(name, email);
    setUser(nextUser);
    setShowAuth(false);
    notify(`Signed in as ${nextUser.name}`, true);
  };

  const handleRegister = ({ name, email }) => {
    const nextUser = signInLocal(name, email);
    setUser(nextUser);
    setMembers((prev) => {
      if (prev.some((m) => m.name.toLowerCase() === nextUser.name.toLowerCase())) {
        return prev;
      }
      return [
        ...prev,
        { name: nextUser.name, role: "MEMBER", interests: [], note: "", exclude: "", wishlist: null },
      ];
    });
    setShowAuth(false);
    notify(`Account created for ${nextUser.name}!`, true);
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
              unreadCount={unreadMessages}
              onSelect={navigateTo}
              onGoHome={() => navigateTo("home")}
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
                  members={members}
                  pairings={pairings}
                  notifications={notifications}
                  unreadCount={unreadMessages}
                  onNavigate={navigateTo}
                  onCreateGroup={() => navigateTo("create")}
                  onJoinGroup={handleJoinGroup}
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
                  onGoToGroups={() => navigateTo("groups")}
                  onAskAIForMatch={handleAskAIForMatch}
                  onGiftStatusChange={(step, receiverName) =>
                    notify(`Gift status for ${receiverName}: ${step.icon} ${step.label}`, true)
                  }
                />
              )}

              {page === "ai" && (
                <GiftAssistant
                  matchMember={myMatchMember}
                  budget={group.budget}
                  autoPrompt={aiAutoPrompt}
                  onAutoPromptUsed={() => setAiAutoPrompt("")}
                />
              )}

              {page === "chat" && (
                <AnonymousChat
                  groupId={group.group_id}
                  onMessageSent={(_, role) =>
                    notify(`New anonymous message sent as ${role === "SANTA" ? "Santa" : "Receiver"}`, true)
                  }
                />
              )}

              {page === "notifications" && (
                <Notifications
                  items={notifications}
                  onClear={() => {
                    setNotifications([]);
                    notify("Notifications cleared");
                  }}
                />
              )}

              {page === "settings" && <Settings />}
            </div>
          </div>
        )}
      </main>

      {showAuth && (
        <div className="modal-backdrop" onClick={() => setShowAuth(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            {authMode === "register" ? (
              <Register
                onRegister={handleRegister}
                onSwitchToLogin={() => setAuthMode("login")}
                onCancel={() => setShowAuth(false)}
              />
            ) : (
              <Login
                initialName={user.name}
                initialEmail={user.email}
                onLogin={handleLogin}
                onSwitchToRegister={() => setAuthMode("register")}
                onCancel={() => setShowAuth(false)}
              />
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}