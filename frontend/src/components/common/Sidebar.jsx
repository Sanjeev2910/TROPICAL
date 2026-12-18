const MENU_ITEMS = [
  { id: "overview", icon: "🏠", label: "Overview" },
  { id: "groups", icon: "🎄", label: "My Groups" },
  { id: "wishlist", icon: "📝", label: "My Wishlist" },
  { id: "santa", icon: "🎁", label: "My Secret Santa" },
  { id: "ai", icon: "✨", label: "Gift Ideas" },
  { id: "chat", icon: "💬", label: "Messages", badge: "3" },
  { id: "notifications", icon: "🔔", label: "Notifications" },
  { id: "settings", icon: "⚙️", label: "Settings" },
];

export default function Sidebar({ active, onSelect, onGoHome }) {
  return (
    <aside className="dash-sidebar">
      <div className="sidebar-brand" onClick={onGoHome}>
        <span>🎅</span>
        <span>Secret Santa</span>
      </div>

      <div className="sidebar-menu">
        {MENU_ITEMS.map((item) => (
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

      <div className="sidebar-foot">
        <button type="button" className="btn btn-ghost btn-sm btn-full" onClick={onGoHome}>
          ← Back to Home
        </button>
      </div>
    </aside>
  );
}