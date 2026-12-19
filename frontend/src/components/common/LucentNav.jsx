import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playUiTone } from "../../utils/uiSound";

const NAV_TABS = [
  { id: "overview", label: "Overview", icon: "grid", match: ["overview", "explore"] },
  { id: "groups", label: "My Groups", icon: "users", match: ["groups", "create"] },
  { id: "wishlist", label: "Wishlist", icon: "heart", match: ["wishlist"] },
  { id: "santa", label: "Secret Santa", icon: "gift", match: ["santa"] },
  { id: "ai", label: "AI Gifts", icon: "spark", match: ["ai"] },
  { id: "chat", label: "Chat", icon: "chat", match: ["chat"] },
  { id: "tracker", label: "Tracker", icon: "box", match: ["tracker", "missions", "memories"] },
];

const SUB_TABS = {
  overview: [
    { id: "overview", label: "Overview", icon: "grid" },
    { id: "explore", label: "Explore", icon: "globe" },
  ],
  groups: [
    { id: "groups", label: "My Groups", icon: "users" },
    { id: "create", label: "Create Group", icon: "plus" },
  ],
  tracker: [
    { id: "tracker", label: "Gift Tracker", icon: "box" },
    { id: "missions", label: "Missions", icon: "target" },
    { id: "memories", label: "Memories", icon: "camera" },
  ],
};

function Icon({ name, size = 16 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "home": return <svg {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /></svg>;
    case "grid": return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
    case "globe": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
    case "users": return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case "plus": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></svg>;
    case "heart": return <svg {...p}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>;
    case "gift": return <svg {...p}><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 12 8 12 8s2.5-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>;
    case "spark": return <svg {...p}><path d="m12 3-1.9 5.8L4.3 10.7l5.8 1.9L12 18.4l1.9-5.8 5.8-1.9-5.8-1.9L12 3z" /></svg>;
    case "chat": return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case "box": return <svg {...p}><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></svg>;
    case "target": return <svg {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></svg>;
    case "camera": return <svg {...p}><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></svg>;
    case "bell": return <svg {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>;
    case "settings": return <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
    case "shield": return <svg {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
    case "help": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" /></svg>;
    case "user": return <svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>;
    case "volOn": return <svg {...p}><path d="M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" /></svg>;
    case "volOff": return <svg {...p}><path d="M11 5 6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6" /></svg>;
    default: return null;
  }
}

export default function LucentNav({ page, onNavigate, isAdmin, user, muted, onToggleMute }) {
  const trackRef = useRef(null);
  const pillRef = useRef(null);
  const itemRefs = useRef({});
  const prevClipRef = useRef(null);
  const menuRef = useRef(null);
  const [animating, setAnimating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeParent = NAV_TABS.find((t) => t.match.includes(page))?.id || null;
  const subTabs = activeParent ? SUB_TABS[activeParent] || null : null;

  const go = (id, type = "tab") => {
    playUiTone(type);
    setMenuOpen(false);
    onNavigate(id);
  };

  useEffect(() => {
    const closeOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  useLayoutEffect(() => {
    const box = trackRef.current;
    const pill = pillRef.current;
    const target = activeParent ? itemRefs.current[activeParent] : null;
    if (!box || !pill || !target) {
      if (pill) pill.style.opacity = "0";
      return;
    }

    const W = box.scrollWidth;
    const H = box.offsetHeight;
    const L = target.offsetLeft;
    const R = W - (target.offsetLeft + target.offsetWidth);
    const T = target.offsetTop;
    const B = H - (target.offsetTop + target.offsetHeight);
    const nextClip = { l: L, r: R, t: T, b: B };
    const toStr = `inset(${T}px ${R}px ${B}px ${L}px round 99px)`;

    pill.style.opacity = "1";
    const prev = prevClipRef.current;

    if (!prev || typeof pill.animate !== "function") {
      pill.style.clipPath = toStr;
      prevClipRef.current = nextClip;
      return;
    }

    const movingRight = L >= prev.l;
    const stretchStr = movingRight
      ? `inset(${T}px ${R}px ${B}px ${prev.l}px round 99px)`
      : `inset(${T}px ${prev.r}px ${B}px ${L}px round 99px)`;
    const fromStr = `inset(${prev.t}px ${prev.r}px ${prev.b}px ${prev.l}px round 99px)`;

    setAnimating(true);
    const anim = pill.animate(
      [
        { clipPath: fromStr, offset: 0 },
        { clipPath: stretchStr, offset: 0.42 },
        { clipPath: toStr, offset: 1 },
      ],
      { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      pill.style.clipPath = toStr;
      setAnimating(false);
    };
    prevClipRef.current = nextClip;
    target.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeParent]);

  const profileActive = page === "profile" || page === "settings" || page === "help";

  return (
    <div className="lucent-nav-wrap">
      <header className="lucent-topbar">
        <button className="lucent-brand" onClick={() => go("home", "icon")} title="Go to Home">
          <Icon name="home" size={15} />
          <span>Home</span>
        </button>

        <nav className="lucent-pill-scroll" aria-label="Primary navigation">
          <div className="lucent-pill-track" ref={trackRef}>
            <div
              ref={pillRef}
              className={`lucent-sliding-pill ${animating ? "is-stretching" : ""}`}
              aria-hidden="true"
            />
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                ref={(el) => { itemRefs.current[tab.id] = el; }}
                className={`lucent-tab ${activeParent === tab.id ? "is-active" : ""}`}
                onClick={() => go(tab.id, "tab")}
              >
                <Icon name={tab.icon} size={15} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="lucent-icon-group">
          <button
            className="lucent-icon-btn"
            onClick={onToggleMute}
            title={muted ? "Unmute UI Sound" : "Mute UI Sound"}
          >
            <Icon name={muted ? "volOff" : "volOn"} size={16} />
          </button>

          <button
            className={`lucent-icon-btn ${page === "notifications" ? "is-active" : ""}`}
            onClick={() => go("notifications", "icon")}
            title="Notifications"
          >
            <Icon name="bell" size={16} />
          </button>

          {isAdmin && (
            <button
              className={`lucent-icon-btn ${page === "admin" ? "is-active" : ""}`}
              onClick={() => go("admin", "icon")}
              title="Admin Dashboard"
            >
              <Icon name="shield" size={16} />
            </button>
          )}

          <div className="lucent-profile-wrap" ref={menuRef}>
            <button
              className={`lucent-avatar-btn ${profileActive || menuOpen ? "is-active" : ""}`}
              onClick={() => { playUiTone("icon"); setMenuOpen((o) => !o); }}
              title="Profile, Settings & Help"
            >
              {(user?.name || "H").charAt(0).toUpperCase()}
            </button>

            {menuOpen && (
              <div className="lucent-profile-menu" role="menu">
                <div className="lucent-menu-head">
                  <strong>{user?.name || "Himanshu"}</strong>
                  <span>{user?.email || "host@college.edu"}</span>
                </div>
                <button className={`lucent-menu-item ${page === "profile" ? "is-active" : ""}`} onClick={() => go("profile", "icon")}>
                  <Icon name="user" size={15} />
                  <span>My Profile</span>
                </button>
                <button className={`lucent-menu-item ${page === "settings" ? "is-active" : ""}`} onClick={() => go("settings", "icon")}>
                  <Icon name="settings" size={15} />
                  <span>Settings</span>
                </button>
                <button className={`lucent-menu-item ${page === "help" ? "is-active" : ""}`} onClick={() => go("help", "icon")}>
                  <Icon name="help" size={15} />
                  <span>Help & Support</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {subTabs && (
        <div className="lucent-subbar" role="tablist" aria-label="Section tabs">
          {subTabs.map((sub) => (
            <button
              key={sub.id}
              className={`lucent-subtab ${page === sub.id ? "is-active" : ""}`}
              onClick={() => go(sub.id, "tab")}
            >
              <Icon name={sub.icon} size={14} />
              <span>{sub.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
