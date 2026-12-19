import { playUiTone } from "../utils/uiSound";

const KPI_DATA = [
  { label: "Active Groups", value: "04", hint: "2 draws ready", icon: "👥" },
  { label: "Upcoming Events", value: "02", hint: "Next: Dec 24", icon: "📅" },
  { label: "Wishlist Items", value: "08", hint: "3 must-haves", icon: "🎁" },
  { label: "Unread Messages", value: "03", hint: "Anonymous chat", icon: "💬" },
];

const RECENT_ACTIVITY = [
  { title: "Aman joined Elf Squad", meta: "QR code SNOW26 • 1h ago", icon: "✨" },
  { title: "Priya updated her wishlist", meta: "3 items added • 2h ago", icon: "🛍️" },
  { title: "Exchange reminder set", meta: "Dec 24, 2026 • Today", icon: "🔔" },
  { title: "AI Gift idea saved", meta: "Budget ₹800 combo • Today", icon: "🤖" },
];

const UPCOMING_EVENTS = [
  { name: "Elf Squad Exchange", date: "Dec 24, 2026", mode: "In Person", budget: "₹500" },
  { name: "Campus Coders Swap", date: "Dec 26, 2026", mode: "Online / Mail", budget: "₹800" },
];

const CHART_POINTS = [
  { label: "Mon", val: 28 },
  { label: "Tue", val: 42 },
  { label: "Wed", val: 38 },
  { label: "Thu", val: 64 },
  { label: "Fri", val: 72 },
  { label: "Sat", val: 88 },
  { label: "Sun", val: 95 },
];

export default function Dashboard({ user, group, members = [], pairings = null, onNavigate }) {
  const go = (id) => {
    playUiTone("tab");
    if (onNavigate) onNavigate(id);
  };

  const withWishlist = members.filter((m) => m.wishlist).length;
  const pct = members.length ? Math.round((withWishlist / members.length) * 100) : 0;

  // Build smooth SVG chart path
  const W = 520;
  const H = 150;
  const coords = CHART_POINTS.map((p, i) => ({
    x: (i / (CHART_POINTS.length - 1)) * W,
    y: H - (p.val / 100) * (H - 22) - 10,
    ...p,
  }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${W} ${H} L 0 ${H} Z`;

  return (
    <div className="dash-bento">
      {/* Header Row */}
      <div className="dash-head">
        <div>
          <span className="dash-eyebrow">🎄 Secret Santa Overview</span>
          <h1 className="dash-title">Welcome back, {user?.name || "Himanshu"}</h1>
          <p className="dash-sub">
            Illustrative dashboard data, not live account information.
          </p>
        </div>
        <div className="dash-head-actions">
          <button className="dash-btn-ghost" onClick={() => go("create")}>
            + Create Group
          </button>
          <button className="dash-btn-gold" onClick={() => go("santa")}>
            🎁 {pairings ? "Reveal My Match" : "Check Draw Status"}
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="dash-kpi-grid">
        {KPI_DATA.map((kpi) => (
          <div key={kpi.label} className="dash-card dash-kpi-card">
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">{kpi.label}</span>
              <span className="dash-kpi-icon">{kpi.icon}</span>
            </div>
            <div className="dash-kpi-value">{kpi.value}</div>
            <div className="dash-kpi-hint">{kpi.hint}</div>
          </div>
        ))}
      </div>

      {/* Main Analytics + Secret Santa Status Row */}
      <div className="dash-main-grid">
        <div className="dash-card dash-chart-card">
          <div className="dash-card-head">
            <div>
              <h3 className="dash-card-title">Gift Activity & Readiness</h3>
              <p className="dash-card-sub">Weekly participation trend across active groups</p>
            </div>
            <div className="dash-big-metric">
              <span>{group?.currencySymbol || "₹"}{group?.budget || 500}</span>
              <small>Group Budget</small>
            </div>
          </div>

          <div className="dash-chart-wrap">
            <svg viewBox={`0 0 ${W} ${H + 22}`} className="dash-chart-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f6c95e" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="#34d399" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#091c15" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#emeraldArea)" />
              <path d={linePath} fill="none" stroke="#f6c95e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {coords.map((c) => (
                <g key={c.label}>
                  <circle cx={c.x} cy={c.y} r="4.5" fill="#091c15" stroke="#f6c95e" strokeWidth="2.5" />
                  <text x={c.x} y={H + 16} textAnchor="middle" fill="#8cb6a3" fontSize="11">
                    {c.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="dash-card dash-status-card">
          <h3 className="dash-card-title">Secret Santa Status</h3>
          <p className="dash-card-sub">{group?.name || "Elf Squad"} • Code {group?.inviteCode || "SNOW26"}</p>

          <div className="dash-status-pill">
            {pairings ? "✅ Draw Completed — Ready to Reveal" : "⏳ Waiting to Run Draw"}
          </div>

          <div className="dash-progress-block">
            <div className="dash-progress-label">
              <span>Wishlists Completed</span>
              <strong>{withWishlist}/{members.length || 4} ({pct}%)</strong>
            </div>
            <div className="dash-progress-track">
              <div className="dash-progress-fill" style={{ width: `${Math.max(pct, 18)}%` }} />
            </div>
          </div>

          <div className="dash-status-meta">
            <div><span>Members</span><strong>{members.length}</strong></div>
            <div><span>Exchange</span><strong>{group?.exchangeDate || "Dec 24"}</strong></div>
            <div><span>Mode</span><strong>{group?.eventType === "ONLINE" ? "Online" : "In Person"}</strong></div>
          </div>

          <button className="dash-btn-gold dash-full-btn" onClick={() => go("groups")}>
            Open Group Controls →
          </button>
        </div>
      </div>

      {/* Bottom 3-Column Bento Grid */}
      <div className="dash-bottom-grid">
        <div className="dash-card">
          <h3 className="dash-card-title">Upcoming Events</h3>
          <div className="dash-list">
            {UPCOMING_EVENTS.map((evt) => (
              <div key={evt.name} className="dash-list-item">
                <div>
                  <div className="dash-item-title">{evt.name}</div>
                  <div className="dash-item-meta">{evt.date} • {evt.mode}</div>
                </div>
                <span className="dash-tag">{evt.budget}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Recent Activity</h3>
          <div className="dash-list">
            {RECENT_ACTIVITY.map((item) => (
              <div key={item.title} className="dash-list-item">
                <div className="dash-item-left">
                  <span className="dash-mini-icon">{item.icon}</span>
                  <div>
                    <div className="dash-item-title">{item.title}</div>
                    <div className="dash-item-meta">{item.meta}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Quick Actions</h3>
          <div className="dash-quick-grid">
            <button className="dash-quick-btn" onClick={() => go("wishlist")}><span>🎁</span>My Wishlist</button>
            <button className="dash-quick-btn" onClick={() => go("ai")}><span>🤖</span>AI Gift Ideas</button>
            <button className="dash-quick-btn" onClick={() => go("chat")}><span>💬</span>Anon Chat</button>
            <button className="dash-quick-btn" onClick={() => go("tracker")}><span>📦</span>Gift Tracker</button>
          </div>
        </div>
      </div>
    </div>
  );
}
