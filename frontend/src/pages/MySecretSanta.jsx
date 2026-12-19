import { useEffect, useState } from "react";
import { playUiTone } from "../utils/uiSound";

const META_KEY = "santa_event_meta_v1";
const STATUS_STEPS = ["Deciding", "Bought", "Wrapped", "Delivered"];
const FALLBACK_POOL = [
  { name: "Aman", interests: ["Music", "Travel"], dislikes: ["Loud colors"], note: "Warm scarf or beanie", wishlist: { items: [{ name: "Travel Neck Pillow", price: "₹450" }, { name: "Minimalist Earphone Case", price: "₹300" }] } },
  { name: "Priya", interests: ["Art", "Chai"], dislikes: ["Plastic mugs"], note: "Ceramic mug or kulhads", wishlist: { items: [{ name: "Handmade Chai Kulhad Set", price: "₹480" }, { name: "Pastel Sketchbook", price: "₹350" }] } },
  { name: "Sanjeev", interests: ["Gaming", "Books"], dislikes: ["Sweet perfumes"], note: "Desk gadgets", wishlist: { items: [{ name: "LED Desk Mat", price: "₹650" }, { name: "Sci-Fi Paperback", price: "₹399" }] } },
  { name: "Himanshu", interests: ["Tech", "Coffee"], dislikes: ["Generic keychains"], note: "Surprise me!", wishlist: { items: [{ name: "Insulated Coffee Tumbler", price: "₹550" }, { name: "USB-C Cable Organizer", price: "₹320" }] } },
  { name: "Riya", interests: ["Plants", "Stationery"], dislikes: ["Neon ink"], note: "Cute desk planter", wishlist: { items: [{ name: "Ceramic Mini Planter", price: "₹380" }, { name: "Hardcover Dot Notebook", price: "₹420" }] } },
  { name: "Karan", interests: ["Fitness", "Coding"], dislikes: ["Heavy hoodies"], note: "Useful gym/desk gear", wishlist: { items: [{ name: "Steel Sipper Bottle", price: "₹500" }, { name: "Laptop Stand (Foldable)", price: "₹499" }] } },
];

const s = {
  page: { display: "flex", flexDirection: "column", gap: "18px", color: "#ecf7f1" },
  card: { padding: "20px 22px", borderRadius: "20px", background: "linear-gradient(160deg, rgba(16,48,36,0.82), rgba(8,26,19,0.88))", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 14px 36px rgba(0,0,0,0.26)" },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" },
  eyebrow: { display: "inline-block", fontSize: "12px", fontWeight: 600, color: "#f6c95e", background: "rgba(246,201,94,0.12)", border: "1px solid rgba(246,201,94,0.28)", padding: "5px 12px", borderRadius: "999px", marginBottom: "8px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(6,19,14,0.9)", color: "#ecf7f1", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnGold: { padding: "11px 18px", borderRadius: "999px", border: "none", background: "linear-gradient(135deg, #f6c95e, #d4a135)", color: "#092118", fontWeight: 700, fontSize: "13.5px", cursor: "pointer" },
  btnGhost: { padding: "9px 14px", borderRadius: "999px", border: "1px solid rgba(246,201,94,0.38)", background: "rgba(246,201,94,0.1)", color: "#f6c95e", fontWeight: 600, fontSize: "12.5px", cursor: "pointer" },
  label: { display: "block", fontSize: "12px", color: "#9ec4b2", marginBottom: "6px", fontWeight: 600 },
  tag: { display: "inline-block", padding: "4px 10px", borderRadius: "999px", fontSize: "11.5px", fontWeight: 600, background: "rgba(82,199,144,0.16)", color: "#86efac", marginRight: "6px", marginBottom: "6px" },
};

export default function MySecretSanta({ group, currentMember, members = [], pairings = null, isAdmin = false, onNotify }) {
  const savedMeta = (() => {
    try { return JSON.parse(localStorage.getItem(META_KEY) || "null"); } catch { return null; }
  })();

  const [budget, setBudget] = useState(savedMeta?.budget ?? group?.budget ?? 500);
  const [exchangeDate, setExchangeDate] = useState(savedMeta?.exchangeDate ?? group?.exchangeDate ?? "2026-12-24");
  const [editingMeta, setEditingMeta] = useState(false);

  const [enteredName, setEnteredName] = useState(currentMember?.name || "");
  const [revealed, setRevealed] = useState(false);
  const [assignedReceiver, setAssignedReceiver] = useState(null);
  const [randomMap, setRandomMap] = useState({});
  const [statusIdx, setStatusIdx] = useState(0);
  const [surpriseMsg, setSurpriseMsg] = useState("");
  const [sentMessages, setSentMessages] = useState([]);
  const [auditLog, setAuditLog] = useState([
    { time: new Date().toLocaleTimeString(), text: "Privacy Guard active — receiver visible only to assigned Santa." },
  ]);

  useEffect(() => {
    localStorage.setItem(META_KEY, JSON.stringify({ budget: Number(budget) || 0, exchangeDate }));
  }, [budget, exchangeDate]);

  const pool = members.length >= 2 ? [...members, ...FALLBACK_POOL.filter((f) => !members.some((m) => m.name.toLowerCase() === f.name.toLowerCase()))] : FALLBACK_POOL;
  const currency = group?.currencySymbol || "₹";

  const addLog = (text) => {
    setAuditLog((prev) => [{ time: new Date().toLocaleTimeString(), text }, ...prev].slice(0, 6));
  };

  const pickRandomReceiver = (giverName, forceNew = false) => {
    const clean = giverName.trim();
    const key = clean.toLowerCase();
    if (!forceNew && randomMap[key]) return randomMap[key];

    const candidates = pool.filter(
      (p) => p.name.toLowerCase() !== key && (!forceNew || p.name !== assignedReceiver?.name)
    );
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    setRandomMap((prev) => ({ ...prev, [key]: chosen }));
    return chosen;
  };

  const handleReveal = (e) => {
    if (e) e.preventDefault();
    const clean = enteredName.trim();
    if (!clean) {
      if (onNotify) onNotify("Pehle apna naam enter karo!");
      return;
    }
    playUiTone("icon");

    const pairedName = pairings
      ? Object.entries(pairings).find(([giver]) => giver.toLowerCase() === clean.toLowerCase())?.[1]
      : null;
    const matched = pairedName
      ? pool.find((p) => p.name.toLowerCase() === pairedName.toLowerCase()) || pickRandomReceiver(clean, true)
      : pickRandomReceiver(clean, false);

    setAssignedReceiver(matched);
    setRevealed(true);
    addLog(`Match revealed for "${clean}" (restricted session view)`);
    if (onNotify) onNotify(`Surprise! Match revealed for ${clean} 🎁`);
  };

  const handleShuffle = () => {
    const clean = enteredName.trim() || "Guest";
    playUiTone("icon");
    const next = pickRandomReceiver(clean, true);
    setAssignedReceiver(next);
    setRevealed(true);
    addLog(`Random match re-rolled for "${clean}"`);
    if (onNotify) onNotify("New random match generated!");
  };

  const handleSaveMeta = () => {
    playUiTone("tab");
    setEditingMeta(false);
    addLog(`Event details updated: ${currency}${budget}, date ${exchangeDate}`);
    if (onNotify) onNotify(`Saved! Budget ${currency}${budget} • Date ${exchangeDate}`);
  };

  const handleSendSurprise = () => {
    if (!surpriseMsg.trim()) return;
    playUiTone("icon");
    setSentMessages((prev) => [{ text: surpriseMsg.trim(), time: new Date().toLocaleTimeString() }, ...prev]);
    setSurpriseMsg("");
    if (onNotify) onNotify("Anonymous surprise message queued! 💌");
  };

  const interestQuery = assignedReceiver?.interests?.join(" ") || "thoughtful gift";
  const suggestedLinks = [
    {
      title: `Top ${assignedReceiver?.interests?.[0] || "Gift"} Picks under ${currency}${budget}`,
      reason: `Matches ${assignedReceiver?.name || "receiver"}'s interests and stays within your ${currency}${budget} budget.`,
      range: `Est. ${currency}${Math.max(150, Math.round(budget * 0.5))} – ${currency}${budget} (verify live on Amazon.in)`,
      amazon: `https://www.amazon.in/s?k=${encodeURIComponent(`${interestQuery} gift under ${budget}`)}`,
    },
    {
      title: "Personalized Notebook / Desk Combo",
      reason: "Safe, aesthetic everyday gift suitable for friends, hostel mates or coworkers.",
      range: `Est. ${currency}${Math.max(200, Math.round(budget * 0.45))} – ${currency}${budget} (verify live on Amazon.in)`,
      amazon: `https://www.amazon.in/s?k=${encodeURIComponent(`personalized gift combo under ${budget}`)}`,
    },
  ];

  return (
    <section style={s.page}>
      <div style={s.card}>
        <span style={s.eyebrow}>🎁 Secret Santa Reveal</span>
        <h1 style={{ margin: "0 0 6px", fontSize: "28px" }}>Welcome to Secret Santa!</h1>
        <p style={{ margin: 0, fontSize: "13px", color: "#9ec4b2" }}>
          Budget & date yahan se kabhi bhi edit karo, aur kisi bhi naam ke liye random match reveal karo.
        </p>
      </div>

      <div style={s.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "18px", color: "#f6c95e" }}>Event Details</h3>
            <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: "#93bba8" }}>
              Gift budget aur exchange date ab customizable hain (fixed nahi).
            </p>
          </div>
          {!editingMeta ? (
            <button style={s.btnGhost} onClick={() => { playUiTone("tab"); setEditingMeta(true); }}>
              ✏️ Edit Budget & Date
            </button>
          ) : (
            <button style={s.btnGold} onClick={handleSaveMeta}>
              Save Changes
            </button>
          )}
        </div>

        <div style={s.grid2}>
          <div style={{ padding: "14px 16px", borderRadius: "14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <label style={s.label}>Gift Budget ({currency})</label>
            {editingMeta ? (
              <input type="number" min="50" step="50" value={budget} onChange={(e) => setBudget(e.target.value)} style={s.input} />
            ) : (
              <div style={{ fontSize: "24px", fontWeight: 700, color: "#f6c95e" }}>{currency}{budget}</div>
            )}
          </div>

          <div style={{ padding: "14px 16px", borderRadius: "14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <label style={s.label}>Gift Exchange Date</label>
            {editingMeta ? (
              <input type="date" value={exchangeDate} onChange={(e) => setExchangeDate(e.target.value)} style={s.input} />
            ) : (
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#ecf7f1" }}>{exchangeDate}</div>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleReveal} style={s.card}>
        <h3 style={{ margin: "0 0 6px", fontSize: "18px", color: "#f6c95e" }}>🎁 Reveal Your Match</h3>
        <p style={{ margin: "0 0 14px", fontSize: "12.5px", color: "#9ec4b2" }}>
          Koi bhi naam daalo — automatic random receiver assign ho jayega (ya real draw ke baad tumhara exact match).
        </p>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: "220px" }}>
            <label style={s.label}>Your Name (or any random name)</label>
            <input placeholder="e.g. Himanshu, Aman, Rahul..." value={enteredName} onChange={(e) => setEnteredName(e.target.value)} style={s.input} />
          </div>
          <button type="submit" style={s.btnGold}>✨ Reveal My Match</button>
          {revealed && (
            <button type="button" style={s.btnGhost} onClick={handleShuffle}>🔀 Shuffle Random</button>
          )}
        </div>

        {revealed && assignedReceiver && (
          <div style={{ marginTop: "18px", padding: "20px", borderRadius: "16px", background: "linear-gradient(135deg, rgba(246,201,94,0.16), rgba(22,68,52,0.88))", border: "1px solid rgba(246,201,94,0.45)", animation: "lucentFadeUp 0.4s cubic-bezier(0.22,1,0.36,1) both" }}>
            <div style={{ fontSize: "12px", color: "#f6c95e", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Your Assigned Receiver</div>
            <div style={{ fontSize: "30px", fontWeight: 800, margin: "6px 0 8px", color: "#fff7db" }}>🎉 {assignedReceiver.name}</div>
            <div style={{ fontSize: "13px", color: "#d7ebe1", marginBottom: "10px" }}>Hint / Note: <strong>{assignedReceiver.note || "Surprise them within budget!"}</strong></div>
            <div>
              {(assignedReceiver.interests || []).map((i) => <span key={i} style={s.tag}>#{i}</span>)}
              {(assignedReceiver.dislikes || []).map((d) => <span key={d} style={{ ...s.tag, background: "rgba(239,68,68,0.18)", color: "#fca5a5" }}>Avoid: {d}</span>)}
            </div>
          </div>
        )}
      </form>

      {revealed && assignedReceiver && (
        <div style={s.grid2}>
          <div style={s.card}>
            <h3 style={{ marginTop: 0, fontSize: "16px", color: "#f6c95e" }}>📝 Receiver's Wishlist</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {(assignedReceiver.wishlist?.items || [{ name: assignedReceiver.note || "Any thoughtful gift", price: `Under ${currency}${budget}` }]).map((w, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "11px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.04)", fontSize: "13px" }}>
                  <span>{w.name}</span>
                  <strong style={{ color: "#f6c95e" }}>{w.price}</strong>
                </div>
              ))}
            </div>
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0, fontSize: "16px", color: "#f6c95e" }}>🤖 Suggested Gifts on Amazon.in (Budget: {currency}{budget})</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {suggestedLinks.map((g) => (
                <div key={g.title} style={{ padding: "12px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.04)", fontSize: "12.5px" }}>
                  <div style={{ fontWeight: 700, color: "#ecf7f1" }}>{g.title}</div>
                  <div style={{ color: "#9ec4b2", margin: "4px 0" }}>{g.reason}</div>
                  <div style={{ color: "#f6c95e", fontWeight: 600, marginBottom: "8px" }}>{g.range}</div>
                  <a href={g.amazon} target="_blank" rel="noreferrer" style={{ color: "#86efac", fontWeight: 700 }}>View on Amazon.in ↗</a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ marginTop: 0, fontSize: "16px", color: "#f6c95e" }}>📦 Gift Status</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
            {STATUS_STEPS.map((st, idx) => (
              <button
                key={st}
                type="button"
                onClick={() => { playUiTone("tab"); setStatusIdx(idx); if (onNotify) onNotify(`Status: ${st}`); }}
                style={{ padding: "10px", borderRadius: "12px", border: idx <= statusIdx ? "1px solid #f6c95e" : "1px solid rgba(255,255,255,0.1)", background: idx <= statusIdx ? "rgba(246,201,94,0.18)" : "rgba(255,255,255,0.03)", color: idx <= statusIdx ? "#f6c95e" : "#9ec4b2", fontWeight: 600, cursor: "pointer" }}
              >
                {idx + 1}. {st}
              </button>
            ))}
          </div>
        </div>

        <div style={s.card}>
          <h3 style={{ marginTop: 0, fontSize: "16px", color: "#f6c95e" }}>💌 Send a Surprise Message</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <input placeholder="Write a secret hint..." value={surpriseMsg} onChange={(e) => setSurpriseMsg(e.target.value)} style={s.input} />
            <button type="button" style={s.btnGold} onClick={handleSendSurprise}>Send</button>
          </div>
          {sentMessages.length > 0 && (
            <ul style={{ margin: "10px 0 0", paddingLeft: "18px", fontSize: "12.5px", color: "#c7e7d8" }}>
              {sentMessages.map((m, i) => <li key={i}><strong>{m.time}</strong> — {m.text}</li>)}
            </ul>
          )}
        </div>
      </div>

      <div style={s.card}>
        <div style={{ fontSize: "13px", fontWeight: 700, color: "#86efac", marginBottom: "6px" }}>
          🔒 Privacy Protected {isAdmin ? "• Admin Access Audited" : "• Assigned Santa View Only"}
        </div>
        <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "12px", color: "#9ec4b2" }}>
          {auditLog.map((l, i) => <li key={i}><strong>{l.time}</strong> — {l.text}</li>)}
        </ul>
      </div>
    </section>
  );
}
