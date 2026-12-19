const SECTIONS = [
  {
    title: "Main",
    items: [
      { id: "overview", icon: "🏠", label: "Dashboard" },
      { id: "explore", icon: "🧭", label: "Explore Events" },
      { id: "groups", icon: "🎄", label: "My Groups" },
      { id: "create", icon: "➕", label: "Create Group" },
      { id: "wishlist", icon: "📝", label: "My Wishlist" },
      { id: "santa", icon: "🎁", label: "My Secret Santa" },
      { id: "ai", icon: "✨", label: "AI Gift Assistant" },
    ],
  },
  {
    title: "Activity",
    items: [
      { id: "chat", icon: "💬", label: "Anonymous Chat", badge: "3" },
      { id: "tracker", icon: "📦", label: "Gift Tracker" },
      { id: "missions", icon: "🏆", label: "Gift Missions" },
      { id: "memories", icon: "📸", label: "Memories" },
      { id: "notifications", icon: "🔔", label: "Notifications" },
    ],
  },
  {
    title: "Account",
    items: [
      { id: "profile", icon: "🎅", label: "Profile" },
      { id: "settings", icon: "⚙️", label: "Settings" },
      { id: "help", icon: "🆘", label: "Help & Support" },
    ],
  },
];

export default function Sidebar({ active, isAdmin = false, onSelect, onGoHome }) {
  return (
    <aside className="dash-sidebar">
      <div className="sidebar-brand" onClick={onGoHome}>
        <span>🎅</span>
        <span>Secret Santa</span>
      </div>

      <div className="sidebar-menu" style={{ maxHeight: "72vh", overflowY: "auto" }}>
        {SECTIONS.map((sec) => (
          <div key={sec.title} style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "var(--muted)", padding: "4px 10px", letterSpacing: "0.06em" }}>
              {sec.title}
            </div>
            {sec.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-item ${active === item.id ? "active" : ""}`}
                onClick={() => onSelect(item.id)}
              >
                <span className="sidebar-item-left">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {item.badge && <span className="sidebar-badge">{item.badge}</span>}
              </button>
            ))}
          </div>
        ))}

        {isAdmin && (
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: "8px" }}>
            <button
              type="button"
              className={`sidebar-item ${active === "admin" ? "active" : ""}`}
              onClick={() => onSelect("admin")}
            >
              <span className="sidebar-item-left">
                <span>🛡️</span>
                <span>Admin Dashboard</span>
              </span>
            </button>
          </div>
        )}
      </div>

      <button type="button" className="btn btn-ghost btn-sm btn-full" onClick={onGoHome}>
        ← Home (Landing)
      </button>
    </aside>
  );
}