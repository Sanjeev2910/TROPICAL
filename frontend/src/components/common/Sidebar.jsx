export default function Sidebar({ active, onSelect }) {
  const items = [
    { id: "dashboard", label: "Dashboard" },
    { id: "explore", label: "Explore" },
    { id: "create", label: "Create Group" },
    { id: "wishlist", label: "My Wishlist" },
    { id: "santa", label: "My Secret Santa" },
    { id: "ideas", label: "Gift Ideas" },
    { id: "chat", label: "Anonymous Chat" },
    { id: "notifications", label: "Notifications" },
    { id: "profile", label: "Profile" },
    { id: "settings", label: "Settings" },
  ];
  return (
    <aside className="panel" style={{ minWidth: "210px" }}>
      {items.map((item) => (
        <button
          key={item.id}
          className={`nav-btn ${active === item.id ? "active" : ""}`}
          style={{ display: "block", width: "100%", textAlign: "left", marginBottom: "6px" }}
          onClick={() => onSelect(item.id)}
        >
          {item.label}
        </button>
      ))}
    </aside>
  );
}