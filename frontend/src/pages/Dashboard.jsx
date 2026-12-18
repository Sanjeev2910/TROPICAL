import { useState } from "react";
import GroupCard from "../components/dashboard/GroupCard";

export default function Dashboard({
  user,
  group,
  members = [],
  pairings,
  notifications = [],
  unreadCount = 0,
  onNavigate,
  onCreateGroup,
  onJoinGroup,
}) {
  const [inviteCode, setInviteCode] = useState("");

  const wishlistCount = members.reduce(
    (sum, m) =>
      sum +
      ((m.wishlist?.products?.length || 0) > 0
        ? m.wishlist.products.length
        : (m.note || "").trim().length > 0
          ? 1
          : 0),
    0
  );

  const stats = [
    { value: String(group ? 1 : 0).padStart(2, "0"), label: "Active Groups", icon: "🎄", target: "groups" },
    { value: String(members.length).padStart(2, "0"), label: "Participants", icon: "👥", target: "groups" },
    { value: String(wishlistCount).padStart(2, "0"), label: "Wishlist Items", icon: "📝", target: "wishlist" },
    { value: String(unreadCount).padStart(2, "0"), label: "Unread Messages", icon: "💬", target: "chat" },
  ];

  const activeGroups = group
    ? [
        {
          name: group.name || "Elf Squad",
          memberCount: members.length,
          budget: group.budget || 500,
          inviteCode: group.inviteCode || "SNOW26",
          date: group.exchangeDate || "2026-12-24",
          status: pairings ? "DRAWN" : "OPEN",
        },
      ]
    : [];

  const upcomingEvents = [
    {
      title: `${group?.name || "Secret Santa"} Gift Exchange`,
      date: group?.exchangeDate || "2026-12-24",
      desc: `${(group?.eventType || "IN_PERSON").replace("_", " ")} • Budget ₹${group?.budget || 500}`,
    },
    {
      title: pairings ? "Match Reveal Unlocked" : "Draw Pending",
      date: pairings ? "Ready" : "Waiting",
      desc: pairings
        ? "Open My Secret Santa to reveal your match & track your gift."
        : `Requires 3+ members (${members.length} joined so far).`,
    },
  ];

  const activities = notifications.slice(0, 5);

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const code = inviteCode.trim().toUpperCase();
    if (!code) return;
    onJoinGroup?.(code);
    setInviteCode("");
  };

  return (
    <div className="dash-content">
      {/* Welcome Header */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Welcome back, {user?.name || "Host"}! 🎄</h1>
          <p className="panel-sub" style={{ marginBottom: 0 }}>
            Live overview of your Secret Santa group, wishlists, and draw status.
          </p>
        </div>
        <button className="btn btn-gold" onClick={onCreateGroup}>
          + Create Group
        </button>
      </div>

      {/* Top 4 Live KPI Cards */}
      <div className="kpi-grid">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            className="kpi-card"
            onClick={() => onNavigate(s.target)}
          >
            <div className="kpi-top">
              <span className="kpi-icon">{s.icon}</span>
              <span className="kpi-num">{s.value}</span>
            </div>
            <div className="kpi-label">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Main 2-Column Grid */}
      <div className="dash-grid">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className="emerald-card">
            <div className="card-head-row">
              <h2 className="gold-title" style={{ marginBottom: 0 }}>Active Group</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("groups")}>
                Manage →
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
              {activeGroups.length > 0 ? (
                activeGroups.map((g) => (
                  <GroupCard
                    key={g.name}
                    group={g}
                    onOpen={() => onNavigate("groups")}
                  />
                ))
              ) : (
                <p className="panel-sub" style={{ marginBottom: 0 }}>
                  No active group yet — create one or join with an invite code!
                </p>
              )}
            </div>
          </div>

          <div className="emerald-card">
            <div className="card-head-row" style={{ marginBottom: "8px" }}>
              <h2 className="gold-title" style={{ marginBottom: 0 }}>Recent Activity</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("notifications")}>
                View All →
              </button>
            </div>
            {activities.length > 0 ? (
              activities.map((a, idx) => (
                <div className="rule-card" key={`${a.text}-${idx}`}>
                  <span style={{ fontSize: "0.88rem" }}>{a.text}</span>
                  <span className="rule-desc" style={{ whiteSpace: "nowrap" }}>{a.time}</span>
                </div>
              ))
            ) : (
              <p className="panel-sub" style={{ marginBottom: 0 }}>No recent activity yet.</p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Join Group via Invite Code */}
          <div className="emerald-card">
            <h2 className="gold-title">🎟️ Join a Group</h2>
            <p className="panel-sub">Enter an invite code to join a friend&apos;s Secret Santa squad.</p>
            <form onSubmit={handleJoinSubmit} style={{ display: "flex", gap: "8px" }}>
              <input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="e.g. SNOW26"
                style={{ flex: 1, marginBottom: 0, textTransform: "uppercase" }}
              />
              <button type="submit" className="btn btn-gold btn-sm">
                Join
              </button>
            </form>
          </div>

          {/* Secret Santa Status */}
          <div className="emerald-card santa-status-card">
            <div className="reveal-kicker">YOUR SECRET SANTA STATUS</div>
            <h3 style={{ fontSize: "1.25rem", margin: "6px 0" }}>
              {pairings ? "🎉 Your Match is Ready!" : "🎁 Draw Pending"}
            </h3>
            <p className="panel-sub">
              {pairings
                ? "Unwrap your animated gift box, track progress, or ask AI for gift ideas!"
                : "Run the pairing draw in My Groups to reveal your match."}
            </p>
            <button
              className="btn btn-gold btn-full"
              onClick={() => onNavigate(pairings ? "santa" : "groups")}
            >
              {pairings ? "Reveal My Match ✨" : "Open My Groups →"}
            </button>
          </div>

          {/* Upcoming Events */}
          <div className="emerald-card">
            <h2 className="gold-title">Upcoming Milestone</h2>
            {upcomingEvents.map((ev) => (
              <div className="rule-card" key={ev.title}>
                <div>
                  <strong>{ev.title}</strong>
                  <div className="rule-desc">{ev.desc}</div>
                </div>
                <span className="status-badge pending">{ev.date}</span>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="emerald-card">
            <h2 className="gold-title">Quick Actions</h2>
            <div className="quick-actions-grid">
              <button className="btn btn-ghost btn-sm" onClick={onCreateGroup}>+ New Group</button>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("wishlist")}>📝 Edit Wishlist</button>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("ai")}>✨ AI Gift Ideas</button>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("chat")}>💬 Anon Chat</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
