import { useEffect, useState } from "react";
import { playUiTone } from "../utils/uiSound";

const DASH_STORE = "santa_dashboard_editable_v1";
const DEFAULT_GROUPS = [
  { id: "g1", name: "Elf Squad", members: 4, budget: 500, status: "Active" },
  { id: "g2", name: "Campus Coders", members: 12, budget: 800, status: "Draw Ready" },
  { id: "g3", name: "Hostel Wing B", members: 9, budget: 400, status: "Active" },
  { id: "g4", name: "Design Club Swap", members: 7, budget: 600, status: "Draft" },
];
const DEFAULT_EVENTS = [
  { id: "e1", name: "Elf Squad Exchange", date: "2026-12-24", mode: "In Person", budget: 500 },
  { id: "e2", name: "Campus Coders Swap", date: "2026-12-26", mode: "Online / Mail", budget: 800 },
];
const DEFAULT_WISHLIST = [
  { id: "w1", name: "Insulated Coffee Tumbler", price: 550, mustHave: true },
  { id: "w2", name: "USB-C Cable Organizer", price: 320, mustHave: false },
  { id: "w3", name: "Hardcover Dot Notebook", price: 420, mustHave: true },
];
const DEFAULT_MESSAGES = [
  { id: "m1", from: "Secret Santa", text: "Hint: Check your desk next Tuesday!", time: "25m ago", unread: true },
  { id: "m2", from: "Elf Squad Bot", text: "Priya updated her wishlist preferences.", time: "2h ago", unread: true },
  { id: "m3", from: "Anonymous Elf", text: "Do you prefer dark roast or chai?", time: "Today", unread: true },
];
const CHART_POINTS = [
  { label: "Mon", val: 28 }, { label: "Tue", val: 42 }, { label: "Wed", val: 38 },
  { label: "Thu", val: 64 }, { label: "Fri", val: 72 }, { label: "Sat", val: 88 }, { label: "Sun", val: 95 },
];
const p = {
  box: { padding: "20px 22px", borderRadius: "20px", background: "linear-gradient(160deg, rgba(16,48,36,0.9), rgba(8,26,19,0.94))", border: "1px solid rgba(246,201,94,0.35)", boxShadow: "0 18px 44px rgba(0,0,0,0.36)" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", padding: "12px 14px", borderRadius: "14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" },
  inp: { padding: "8px 11px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.16)", background: "rgba(6,19,14,0.9)", color: "#ecf7f1", fontSize: "13px" },
  btn: { padding: "7px 12px", borderRadius: "999px", border: "1px solid rgba(246,201,94,0.38)", background: "rgba(246,201,94,0.12)", color: "#f6c95e", fontSize: "12px", fontWeight: 600, cursor: "pointer" },
  btnGold: { padding: "8px 14px", borderRadius: "999px", border: "none", background: "linear-gradient(135deg, #f6c95e, #d4a135)", color: "#092118", fontSize: "12px", fontWeight: 700, cursor: "pointer" },
};

export default function Dashboard({ user, group, members = [], pairings = null, onNavigate }) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(DASH_STORE) || "null"); } catch { return null; } })();
  const [activePanel, setActivePanel] = useState(null);
  const [groupsList, setGroupsList] = useState(saved?.groupsList || DEFAULT_GROUPS);
  const [eventsList, setEventsList] = useState(saved?.eventsList || DEFAULT_EVENTS);
  const [wishItems, setWishItems] = useState(saved?.wishItems || DEFAULT_WISHLIST);
  const [messages, setMessages] = useState(saved?.messages || DEFAULT_MESSAGES);
  const [newWish, setNewWish] = useState("");
  const [newWishPrice, setNewWishPrice] = useState("450");

  useEffect(() => { localStorage.setItem(DASH_STORE, JSON.stringify({ groupsList, eventsList, wishItems, messages })); }, [groupsList, eventsList, wishItems, messages]);
  const go = (id) => { playUiTone("tab"); if (onNavigate) onNavigate(id); };
  const togglePanel = (key) => { playUiTone("icon"); setActivePanel((prev) => (prev === key ? null : key)); };

  const unreadCount = messages.filter((m) => m.unread).length;
  const currency = group?.currencySymbol || "₹";
  const withWishlist = members.filter((m) => m.wishlist).length;
  const pct = members.length ? Math.round((withWishlist / members.length) * 100) : 0;

  const kpis = [
    { key: "groups", label: "Active Groups", value: String(groupsList.length).padStart(2, "0"), hint: "Click to view & rename", icon: "👥" },
    { key: "events", label: "Upcoming Events", value: String(eventsList.length).padStart(2, "0"), hint: "Click to edit date/budget", icon: "📅" },
    { key: "wishlist", label: "Wishlist Items", value: String(wishItems.length).padStart(2, "0"), hint: "Click to add or manage", icon: "🎁" },
    { key: "messages", label: "Unread Messages", value: String(unreadCount).padStart(2, "0"), hint: "Click to view & mark read", icon: "💬" },
  ];

  const W = 520, H = 150;
  const coords = CHART_POINTS.map((pt, i) => ({ x: (i / (CHART_POINTS.length - 1)) * W, y: H - (pt.val / 100) * (H - 22) - 10, ...pt }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${W} ${H} L 0 ${H} Z`;

  return (
    <div className="dash-bento">
      <div className="dash-head">
        <div>
          <span className="dash-eyebrow">🎄 Secret Santa Overview</span>
          <h1 className="dash-title">Welcome back, {user?.name || "Himanshu"}</h1>
          <p className="dash-sub">Click any KPI card below to inspect and edit items.</p>
        </div>
        <div className="dash-head-actions">
          <button className="dash-btn-ghost" onClick={() => go("create")}>+ Create Group</button>
          <button className="dash-btn-gold" onClick={() => go("santa")}>🎁 {pairings ? "Reveal My Match" : "Check Draw Status"}</button>
        </div>
      </div>

      <div className="dash-kpi-grid">
        {kpis.map((kpi) => {
          const isOpen = activePanel === kpi.key;
          return (
            <button key={kpi.key} type="button" onClick={() => togglePanel(kpi.key)} className="dash-card dash-kpi-card" style={{ textAlign: "left", cursor: "pointer", borderColor: isOpen ? "rgba(246,201,94,0.75)" : undefined }}>
              <div className="dash-kpi-top"><span className="dash-kpi-label">{kpi.label}</span><span className="dash-kpi-icon">{kpi.icon}</span></div>
              <div className="dash-kpi-value">{kpi.value}</div>
              <div className="dash-kpi-hint">{isOpen ? "▲ Hide details" : `▼ ${kpi.hint}`}</div>
            </button>
          );
        })}
      </div>

      {activePanel === "groups" && (
        <div style={p.box}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "10px", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, color: "#f6c95e" }}>👥 Active Groups (Rename or Edit Budget)</h3>
            <button style={p.btnGold} onClick={() => go("groups")}>Open My Groups →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {groupsList.map((g) => (
              <div key={g.id} style={p.row}>
                <input value={g.name} onChange={(e) => setGroupsList((prev) => prev.map((x) => (x.id === g.id ? { ...x, name: e.target.value } : x)))} style={{ ...p.inp, flex: 1, minWidth: "180px" }} />
                <input type="number" value={g.budget} onChange={(e) => setGroupsList((prev) => prev.map((x) => (x.id === g.id ? { ...x, budget: Number(e.target.value) || 0 } : x)))} style={{ ...p.inp, width: "100px" }} />
                <span style={{ fontSize: "12px", color: "#86efac" }}>{g.members} members • {g.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activePanel === "events" && (
        <div style={p.box}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "10px", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, color: "#f6c95e" }}>📅 Upcoming Events (Edit Date & Budget)</h3>
            <button style={p.btnGold} onClick={() => go("explore")}>Explore More →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {eventsList.map((evt) => (
              <div key={evt.id} style={p.row}>
                <strong style={{ minWidth: "160px", color: "#ecf7f1" }}>{evt.name}</strong>
                <input type="date" value={evt.date} onChange={(e) => setEventsList((prev) => prev.map((x) => (x.id === evt.id ? { ...x, date: e.target.value } : x)))} style={p.inp} />
                <input type="number" value={evt.budget} onChange={(e) => setEventsList((prev) => prev.map((x) => (x.id === evt.id ? { ...x, budget: Number(e.target.value) || 0 } : x)))} style={{ ...p.inp, width: "100px" }} />
                <span style={{ fontSize: "12px", color: "#9ec4b2" }}>{evt.mode}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activePanel === "wishlist" && (
        <div style={p.box}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "10px", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, color: "#f6c95e" }}>🎁 Wishlist Items (Add / Remove)</h3>
            <button style={p.btnGold} onClick={() => go("wishlist")}>Open Full Wishlist →</button>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "12px" }}>
            <input placeholder="New gift item..." value={newWish} onChange={(e) => setNewWish(e.target.value)} style={{ ...p.inp, flex: 1, minWidth: "180px" }} />
            <input type="number" placeholder="Price" value={newWishPrice} onChange={(e) => setNewWishPrice(e.target.value)} style={{ ...p.inp, width: "100px" }} />
            <button type="button" style={p.btnGold} onClick={() => { if (!newWish.trim()) return; playUiTone("icon"); setWishItems((prev) => [{ id: `w-${Date.now()}`, name: newWish.trim(), price: Number(newWishPrice) || 0, mustHave: false }, ...prev]); setNewWish(""); }}>+ Add</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {wishItems.map((item) => (
              <div key={item.id} style={p.row}>
                <span style={{ color: "#ecf7f1", fontWeight: 600 }}>{item.mustHave ? "⭐ " : ""}{item.name}</span>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ color: "#f6c95e", fontWeight: 700 }}>{currency}{item.price}</span>
                  <button type="button" style={p.btn} onClick={() => setWishItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, mustHave: !x.mustHave } : x)))}>{item.mustHave ? "Must-Have" : "Mark Must-Have"}</button>
                  <button type="button" style={{ ...p.btn, color: "#fca5a5", borderColor: "rgba(239,68,68,0.4)" }} onClick={() => setWishItems((prev) => prev.filter((x) => x.id !== item.id))}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activePanel === "messages" && (
        <div style={p.box}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "10px", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, color: "#f6c95e" }}>💬 Unread Messages ({unreadCount})</h3>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" style={p.btn} onClick={() => setMessages((prev) => prev.map((m) => ({ ...m, unread: false })))}>Mark All Read</button>
              <button style={p.btnGold} onClick={() => go("chat")}>Open Anonymous Chat →</button>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {messages.map((m) => (
              <div key={m.id} style={p.row}>
                <div><strong style={{ color: m.unread ? "#f6c95e" : "#9ec4b2" }}>{m.from}</strong><div style={{ fontSize: "13px", color: "#ecf7f1" }}>{m.text}</div><div style={{ fontSize: "11px", color: "#8cb6a3" }}>{m.time}</div></div>
                {m.unread && <button type="button" style={p.btn} onClick={() => setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, unread: false } : x)))}>Mark Read</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="dash-main-grid">
        <div className="dash-card dash-chart-card">
          <div className="dash-card-head">
            <div><h3 className="dash-card-title">Gift Activity & Readiness</h3><p className="dash-card-sub">Weekly participation trend across active groups</p></div>
            <div className="dash-big-metric"><span>{currency}{group?.budget || 500}</span><small>Group Budget</small></div>
          </div>
          <div className="dash-chart-wrap">
            <svg viewBox={`0 0 ${W} ${H + 22}`} className="dash-chart-svg" preserveAspectRatio="none">
              <defs><linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f6c95e" stopOpacity="0.34" /><stop offset="55%" stopColor="#34d399" stopOpacity="0.16" /><stop offset="100%" stopColor="#091c15" stopOpacity="0" /></linearGradient></defs>
              <path d={areaPath} fill="url(#emeraldArea)" />
              <path d={linePath} fill="none" stroke="#f6c95e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {coords.map((c) => (<g key={c.label}><circle cx={c.x} cy={c.y} r="4.5" fill="#091c15" stroke="#f6c95e" strokeWidth="2.5" /><text x={c.x} y={H + 16} textAnchor="middle" fill="#8cb6a3" fontSize="11">{c.label}</text></g>))}
            </svg>
          </div>
        </div>
        <div className="dash-card dash-status-card">
          <h3 className="dash-card-title">Secret Santa Status</h3>
          <p className="dash-card-sub">{groupsList[0]?.name || group?.name || "Elf Squad"} • Code {group?.inviteCode || "SNOW26"}</p>
          <div className="dash-status-pill">{pairings ? "✅ Draw Completed — Ready to Reveal" : "⏳ Waiting to Run Draw"}</div>
          <div className="dash-progress-block"><div className="dash-progress-label"><span>Wishlists Completed</span><strong>{withWishlist}/{members.length || 4} ({pct}%)</strong></div><div className="dash-progress-track"><div className="dash-progress-fill" style={{ width: `${Math.max(pct, 18)}%` }} /></div></div>
          <div className="dash-status-meta"><div><span>Members</span><strong>{members.length}</strong></div><div><span>Exchange</span><strong>{eventsList[0]?.date || group?.exchangeDate || "2026-12-24"}</strong></div><div><span>Mode</span><strong>{group?.eventType === "ONLINE" ? "Online" : "In Person"}</strong></div></div>
          <button className="dash-btn-gold dash-full-btn" onClick={() => go("groups")}>Open Group Controls →</button>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Quick Actions</h3>
        <div className="dash-quick-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
          <button className="dash-quick-btn" onClick={() => go("wishlist")}><span>🎁</span>My Wishlist</button>
          <button className="dash-quick-btn" onClick={() => go("ai")}><span>🤖</span>AI Gift Ideas</button>
          <button className="dash-quick-btn" onClick={() => go("chat")}><span>💬</span>Anon Chat</button>
          <button className="dash-quick-btn" onClick={() => go("tracker")}><span>📦</span>Gift Tracker</button>
        </div>
      </div>
    </div>
  );
}
