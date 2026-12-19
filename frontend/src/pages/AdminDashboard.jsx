export default function AdminDashboard({ membersCount = 4 }) {
  const kpis = [
    { value: "1,248", label: "Total Users", icon: "👥" },
    { value: "86", label: "Total Groups", icon: "🎄" },
    { value: "42", label: "Active Events", icon: "📅" },
    { value: "02", label: "Reported Users", icon: "🚩" },
  ];

  const safetyAlerts = [
    { title: "Suspicious Activity", detail: "3 failed invite-code attempts from same IP", level: "Review", time: "14m ago" },
    { title: "Reported User #R-104", detail: "Spam message flagged in public group chat", level: "Open", time: "1h ago" },
    { title: "System Error (Lambda)", detail: "1 cold-start timeout on /suggest-gifts (auto-retried)", level: "Resolved", time: "3h ago" },
  ];

  const aiMetrics = [
    { label: "AI Gift Queries (Today)", value: "312" },
    { label: "Avg Response Time", value: "1.4s" },
    { label: "Est. AWS Bedrock / Agent Cost", value: "₹42 (illustrative)" },
    { label: "Fallback Rate", value: "2.1%" },
  ];

  const analytics = [
    { label: "Draw Completion Rate", pct: 84 },
    { label: "Wishlist Fill Rate", pct: 76 },
    { label: "QR Code Invite Share Rate", pct: 68 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="emerald-card" style={{ borderColor: "rgba(246,201,94,0.5)" }}>
        <div className="card-head-row" style={{ flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h1 className="dash-title">🛡️ Admin Dashboard</h1>
            <p className="panel-sub" style={{ marginBottom: 0 }}>
              Platform health, moderation, AI usage, and analytics (current squad size: {membersCount}).
            </p>
          </div>
          <span className="status-badge">🔒 Private Wishlists &amp; Pairings Masked</span>
        </div>
        <p className="kpi-disclaimer" style={{ marginBottom: 0 }}>
          Privacy policy: Admin sees only aggregated counts &amp; safety alerts — private wishlists and secret pairings are not exposed here. (Illustrative data.)
        </p>
      </div>

      {/* Top 4 Admin KPIs */}
      <div className="kpi-grid">
        {kpis.map((k) => (
          <div className="kpi-card" key={k.label} style={{ cursor: "default" }}>
            <div className="kpi-top">
              <span className="kpi-icon">{k.icon}</span>
              <span className="kpi-num">{k.value}</span>
            </div>
            <div className="kpi-label">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Safety & System Errors */}
        <div className="emerald-card">
          <h2 className="gold-title">🚨 Reported, Suspicious &amp; System Errors</h2>
          {safetyAlerts.map((a) => (
            <div className="rule-card" key={a.title}>
              <div>
                <strong>{a.title}</strong>
                <div className="rule-desc">{a.detail} • {a.time}</div>
              </div>
              <span className={`status-badge ${a.level === "Resolved" ? "" : "pending"}`}>
                {a.level}
              </span>
            </div>
          ))}
        </div>

        {/* AI Usage & Cost */}
        <div className="emerald-card">
          <h2 className="gold-title">🤖 AI Usage &amp; Cost</h2>
          {aiMetrics.map((m) => (
            <div className="rule-card" key={m.label}>
              <span>{m.label}</span>
              <strong style={{ color: "var(--gold-soft)" }}>{m.value}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Analytics */}
      <div className="emerald-card">
        <h2 className="gold-title">📊 Platform Analytics</h2>
        {analytics.map((a) => (
          <div key={a.label} style={{ marginBottom: "12px" }}>
            <div className="card-head-row" style={{ fontSize: "0.88rem" }}>
              <span>{a.label}</span>
              <strong style={{ color: "var(--gold)" }}>{a.pct}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${a.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}