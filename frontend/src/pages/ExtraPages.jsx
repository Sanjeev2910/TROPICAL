import { useState } from "react";

export function ExploreEvents({ onJoin }) {
  const events = [
    { name: "Campus Winter Swap 2026", budget: "₹400", members: 28, date: "Dec 24" },
    { name: "Developers Secret Santa", budget: "₹600", members: 19, date: "Dec 26" },
    { name: "Eco-Friendly Handmade Exchange", budget: "₹250", members: 15, date: "Dec 25" },
  ];
  return (
    <div className="emerald-card">
      <h2 className="gold-title">🧭 Explore Public Events</h2>
      <p className="panel-sub">Discover open community Secret Santa exchanges near you.</p>
      {events.map((e) => (
        <div className="rule-card" key={e.name}>
          <div>
            <strong>{e.name}</strong>
            <div className="rule-desc">{e.members} joined • Budget {e.budget} • {e.date}</div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => onJoin?.(e.name)}>Join</button>
        </div>
      ))}
    </div>
  );
}

export function GiftTrackerPage() {
  const steps = ["Ordered", "Shipped", "Wrapped", "Delivered"];
  const [active, setActive] = useState(1);
  return (
    <div className="emerald-card">
      <h2 className="gold-title">📦 Gift Tracker</h2>
      <p className="panel-sub">Track purchase, wrapping, and delivery status for your gift.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginTop: "12px" }}>
        {steps.map((s, i) => (
          <button key={s} className={`pill-toggle ${i <= active ? "active" : ""}`} onClick={() => setActive(i)}>
            {i < active ? "✅ " : i === active ? "🚚 " : ""}{s}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GiftMissions() {
  const [done, setDone] = useState([0]);
  const missions = [
    "Complete your Advanced Wishlist",
    "Invite 2 friends via QR code",
    "Send 1 anonymous festive hint",
    "Wrap your gift creatively before Dec 24",
  ];
  const toggle = (i) =>
    setDone((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <div className="emerald-card">
      <h2 className="gold-title">🏆 Gift Missions ({done.length}/{missions.length})</h2>
      <p className="panel-sub">Fun festive challenges while you wait for exchange day.</p>
      {missions.map((m, i) => (
        <div className="rule-card" key={m} style={{ cursor: "pointer" }} onClick={() => toggle(i)}>
          <span>{done.includes(i) ? "✅ " : "○ "}{m}</span>
          <span className={`status-badge ${done.includes(i) ? "" : "pending"}`}>
            {done.includes(i) ? "Done" : "Todo"}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Memories() {
  const past = [
    { year: "Winter 2025", group: "Hostel Wing A", note: "12 friends exchanged handmade mugs & books!" },
    { year: "Winter 2024", group: "First-Year Squad", note: "Zero repeat matches and epic surprise notes." },
  ];
  return (
    <div className="emerald-card">
      <h2 className="gold-title">📸 Memories</h2>
      <p className="panel-sub">Look back at previous Secret Santa events.</p>
      {past.map((p) => (
        <div className="rule-card" key={p.year}>
          <div>
            <strong>{p.group} — {p.year}</strong>
            <div className="rule-desc">{p.note}</div>
          </div>
          <span className="status-badge">Saved</span>
        </div>
      ))}
    </div>
  );
}

export function HelpSupport() {
  return (
    <div className="emerald-card">
      <h2 className="gold-title">🆘 Help &amp; Support</h2>
      <p className="panel-sub">Need assistance with your Secret Santa group or account?</p>
      <div className="rule-card">
        <div>
          <strong>Hackathon / Technical Help</strong>
          <div className="rule-desc">Email organizers at contact@wemakedevs.org</div>
        </div>
        <span className="status-badge">24–48h</span>
      </div>
      <div className="rule-card">
        <div>
          <strong>Privacy &amp; Pairing Questions</strong>
          <div className="rule-desc">Matches are strictly hidden except authorized audited Admin checks.</div>
        </div>
        <span className="status-badge pending">Policy</span>
      </div>
    </div>
  );
}
export function Profile({ user, onSaveUser, onNotify }) {
  const [name, setName] = useState(user?.name || "Himanshu");
  const [email, setEmail] = useState(user?.email || "host@college.edu");
  const [bio, setBio] = useState("Loves coding, filter coffee, and clean tech gadgets.");
  const box = { padding: "18px 20px", borderRadius: "16px", background: "rgba(12,35,27,0.88)", border: "1px solid rgba(255,255,255,0.09)", color: "#ecf7f1", display: "grid", gap: "14px", maxWidth: "560px" };
  const inp = { display: "block", width: "100%", marginTop: "6px", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(6,19,14,0.9)", color: "#ecf7f1" };
  const btn = { padding: "9px 16px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg, #f6c95e, #d4a135)", color: "#0b241b", fontWeight: 700, cursor: "pointer" };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (onSaveUser) onSaveUser({ name: name.trim(), email: email.trim() });
    if (onNotify) onNotify("Profile preferences updated!");
  };
  return (
    <section>
      <h1 style={{ margin: "0 0 6px", fontSize: "24px", color: "#f6c95e" }}>My Profile</h1>
      <p style={{ margin: "0 0 18px", fontSize: "13px", color: "#b6d4c6" }}>Apna account name, email aur gifting preferences manage karo.</p>
      <form onSubmit={handleSubmit} style={box}>
        <label style={{ fontSize: "13px" }}>Display Name<input value={name} onChange={(e) => setName(e.target.value)} style={inp} /></label>
        <label style={{ fontSize: "13px" }}>Email Address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inp} /></label>
        <label style={{ fontSize: "13px" }}>Quick Bio / Gift Hint<textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} style={inp} /></label>
        <div><button type="submit" style={btn}>Save Profile</button></div>
      </form>
    </section>
  );
}
