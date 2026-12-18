export default function Dashboard({
  user,
  group,
  pairings,
  onNavigate,
  onCreateGroup,
}) {
  const stats = [
    { value: "04", label: "Active Groups", icon: "🎄", target: "groups" },
    { value: "02", label: "Upcoming Events", icon: "📅", target: "groups" },
    { value: "08", label: "Wishlist Items", icon: "📝", target: "wishlist" },
    { value: "03", label: "Unread Messages", icon: "💬", target: "chat" },
  ];

  const activeGroups = [
    { name: group?.name || "Elf Squad", members: 4, budget: group?.budget || 500, date: group?.exchangeDate || "2026-12-24", status: pairings ? "DRAWN" : "OPEN" },
    { name: "Hostel Wing B Swap", members: 8, budget: 400, date: "2026-12-25", status: "OPEN" },
    { name: "CSE Coding Club", members: 12, budget: 600, date: "2026-12-27", status: "DRAWN" },
  ];

  const upcomingEvents = [
    { title: "Elf Squad Gift Reveal", date: "Dec 24, 2026", desc: "Exchange gifts at 7:00 PM IST" },
    { title: "Winter Hacks Final Showcase", date: "Dec 25, 2026", desc: "Holiday meetup & group photos" },
  ];

  const activities = [
    { text: "Sanjeev was assigned Co-Admin in Elf Squad", time: "2m ago" },
    { text: "Priya added 'Ceramic Chai Kulhads' to her wishlist", time: "18m ago" },
    { text: "Aman joined using QR invite code SNOW26", time: "1h ago" },
    { text: "AI Gift Assistant generated 3 picks under ₹500", time: "2h ago" },
  ];

  return (
    <div className="dash-content">
      {/* Welcome Header */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Welcome back, {user?.name || "Himanshu"}! 🎄</h1>
          <p className="panel-sub" style={{ marginBottom: 0 }}>
            Here&apos;s what&apos;s happening across your Secret Santa squads.
          </p>
        </div>
        <button className="btn btn-gold" onClick={onCreateGroup}>
          + Create Group
        </button>
      </div>

      {/* Top 4 KPI Cards */}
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
      <p className="kpi-disclaimer">
        Illustrative dashboard data, not live account information.
      </p>

      {/* Main 2-Column Grid */}
      <div className="dash-grid">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className="emerald-card">
            <div className="card-head-row">
              <h2 className="gold-title" style={{ marginBottom: 0 }}>Active Groups</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("groups")}>
                Manage →
              </button>
            </div>
            <div style={{ marginTop: "12px" }}>
              {activeGroups.map((g) => (
                <div className="rule-card" key={g.name}>
                  <div>
                    <strong>{g.name}</strong>
                    <div className="rule-desc">
                      {g.members} members • Budget ₹{g.budget} • Exchange {g.date}
                    </div>
                  </div>
                  <span className={`status-badge ${g.status === "DRAWN" ? "" : "pending"}`}>
                    {g.status === "DRAWN" ? "Drawn" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="emerald-card">
            <h2 className="gold-title">Recent Activities</h2>
            {activities.map((a, idx) => (
              <div className="rule-card" key={idx}>
                <span style={{ fontSize: "0.88rem" }}>{a.text}</span>
                <span className="rule-desc" style={{ whiteSpace: "nowrap" }}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Secret Santa Status */}
          <div className="emerald-card santa-status-card">
            <div className="reveal-kicker">YOUR SECRET SANTA STATUS</div>
            <h3 style={{ fontSize: "1.25rem", margin: "6px 0" }}>
              {pairings ? "🎉 Your Match is Ready!" : "🎁 Draw Pending"}
            </h3>
            <p className="panel-sub">
              {pairings
                ? "Unwrap your animated gift box with countdown & scratch foil!"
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
            <h2 className="gold-title">Upcoming Events</h2>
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