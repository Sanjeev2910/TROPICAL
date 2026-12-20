import { useEffect, useState } from "react";
import { api, isApiConfigured } from "./services/api";
import {
  getAuthToken,
  getCurrentUser,
  isCognitoConfigured,
  registerWithCognito,
  signInWithCognito,
} from "./services/auth";
import { formatNotification } from "./services/notifications";
import { repairPairingAfterDropout, solvePairing } from "./utils/santaLogic";
import { isSoundMuted, toggleSoundMute } from "./utils/uiSound";
import LucentNav from "./components/common/LucentNav";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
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

  const [page, setPage] = useState("home");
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
  const [muted, setMuted] = useState(isSoundMuted());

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
    navigateTo("groups");
    notify(`Group "${created.name}" created (${created.visibility})!`, true);
  };

  const handleJoinGroup = async (inviteCode) => {
    const isDemoCode = inviteCode === (group.inviteCode || "SNOW26").toUpperCase();
    if (isApiConfigured && getAuthToken() && !isDemoCode) {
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
        navigateTo("groups");
        notify(res.message || `Joined group ${inviteCode}!`, true);
        return;
      } catch (err) {
        notify(err.message);
        return;
      }
    }

    if (isDemoCode) {
      navigateTo("groups");
      notify(`Opened ${group.name} (${inviteCode})!`, true);
    } else {
      notify(`Invite code "${inviteCode}" not found.`);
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
    setMembers([...members, { name, role: "MEMBER", interests: ["Tech"], note, exclude: "", wishlist: null }]);
    setPairings(null);
    notify(`${name} added to ${group.name}!`, true);
  };

  const handleRemoveMember = async (name) => {
    const remaining = members.filter((m) => m.name !== name);

    // Pre-draw removal: simple removal
    if (!pairings) {
      setMembers(remaining);
      notify(`${name} removed.`, true);
      return;
    }

    // Late dropout AFTER draw: repair pairings WITHOUT revealing assignments!
    const isRemoteGroup =
      isApiConfigured && getAuthToken() && group.group_id && group.group_id !== "grp-elf-2026";
    if (isRemoteGroup) {
      try {
        const res = await api.handleDropout(group.group_id, name);
        setMembers(remaining);
        try {
          const match = await api.getMyMatch(group.group_id);
          setPairings({ [currentMember?.name || user.name]: match.receiver_name });
        } catch {
          // Keep current state if caller match isn't accessible
        }
        notify(
          `${name} dropped out (${res.strategy.replace("_", " ")}) — ${res.reassigned_count} reassigned, ${res.unchanged_count} unchanged (matches stay secret!).`,
          true
        );
        return;
      } catch {
        // Fall back to local repair when group/members exist only in local state
      }
    }

    const result = repairPairingAfterDropout(pairings, name, members);
    if (!result) {
      notify(
        "Cannot handle dropout: need at least 3 remaining members with compatible exclusions."
      );
      return;
    }
    setMembers(remaining);
    setPairings(result.pairing);
    notify(
      `${name} dropped out (${result.strategy.replace("_", " ")}) — ${result.reassignedCount} reassigned, ${result.unchangedCount} unchanged (matches stay secret!).`,
      true
    );
  };

  const handleUpdateExclusion = (giver, blocked) => {
    setMembers((prev) => prev.map((m) => (m.name === giver ? { ...m, exclude: blocked } : m)));
    setPairings(null);
    notify(`Excluded: ${giver} ✕ ${blocked}`, true);
  };

  const handleDraw = async () => {
    const isRemoteGroup =
      isApiConfigured && getAuthToken() && group.group_id && group.group_id !== "grp-elf-2026";
    if (isRemoteGroup) {
      try {
        await api.runDraw(group.group_id);
        const match = await api.getMyMatch(group.group_id);
        setPairings({ [currentMember?.name || user.name]: match.receiver_name });
        notify("Secret Santa draw completed!", true);
        return;
      } catch {
        // Fall back to local solver when group/members exist only in browser state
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
        m.name === currentMember?.name ? { ...m, wishlist, note: wishlist.likes || m.note } : m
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

  const handleLogin = async ({ name, email, password }) => {
    try {
      const res = await signInWithCognito({ name, email, password });
      setUser(res.user);
      setShowAuth(false);
      if (page === "home") navigateTo("overview");
      notify(
        res.mode === "cognito"
          ? `Signed in via Cognito as ${res.user.name}`
          : `Signed in as ${res.user.name}`,
        true
      );
    } catch (err) {
      notify(err.message || "Sign-in failed");
    }
  };

  const handleRegister = async ({ name, email, password }) => {
    try {
      const res = await registerWithCognito({ name, email, password });
      if (isCognitoConfigured && res.needsConfirmation) {
        setAuthMode("login");
        notify("Verification code sent to your email! Confirm in Cognito, then sign in.", true);
        return;
      }
      const nextUser = res.user || { name, email, id: email.toLowerCase() };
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
      if (page === "home") navigateTo("overview");
      notify(`Account created for ${nextUser.name}!`, true);
    } catch (err) {
      notify(err.message || "Registration failed");
    }
  };

  return (
    <div className="lucent-shell">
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

      {page === "home" ? (
        <main className="container lucent-page-enter">
          <LandingPage
            onCreateGroup={() => navigateTo("create")}
            onJoinGroup={() => navigateTo("groups")}
            onOpenAI={() => navigateTo("ai")}
            onOpenDashboard={() => navigateTo("overview")}
            onLogin={() => {
              setAuthMode("login");
              setShowAuth(true);
            }}
            onSignUp={() => {
              setAuthMode("register");
              setShowAuth(true);
            }}
          />
        </main>
      ) : (
        <div className="lucent-frame">
          <LucentNav
            page={page}
            onNavigate={navigateTo}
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
                notifications={notifications}
                unreadCount={unreadMessages}
                onNavigate={navigateTo}
                onCreateGroup={() => navigateTo("create")}
                onJoinGroup={handleJoinGroup}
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
                onOpenReveal={() => navigateTo("santa")}
                onNotify={notify}
              />
            )}
            {page === "create" && (
              <CreateGroup currentUser={user} onCreate={handleCreateGroup} onCancel={() => navigateTo("overview")} />
            )}
            {page === "wishlist" && (
              <WishlistForm
                key={currentMember?.name}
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
                groupId={group.group_id}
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
              <Notifications
                items={notifications}
                onClear={() => {
                  setNotifications([]);
                  notify("Notifications cleared");
                }}
              />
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
