export default function Navbar({ page, setPage, user, onOpenAuth }) {
  return (
    <nav className="navbar">
      <div className="brand" onClick={() => setPage("home")}>
        <span>🎁</span>
        <span>Secret Santa, Sorted</span>
      </div>
      <div className="nav-links">
        {["home", "join", "dashboard"].map((p) => (
          <button
            key={p}
            className={`nav-btn ${page === p ? "active" : ""}`}
            onClick={() => setPage(p)}
          >
            {p === "home" ? "Home" : p === "join" ? "Join & Rules" : "Dashboard"}
          </button>
        ))}
      </div>
      <button className="user-pill" onClick={onOpenAuth}>
        🎅 {user?.name || "Sign In"}
      </button>
    </nav>
  );
}