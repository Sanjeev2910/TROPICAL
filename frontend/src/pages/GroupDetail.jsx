import { useEffect, useState } from "react";
import MemberList from "../components/group/MemberList";
import InviteCode from "../components/group/InviteCode";

function getCountdown(dateStr) {
  const target = new Date(`${dateStr || "2026-12-24"}T19:00:00`);
  const diff = Math.max(0, target - new Date());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, mins };
}

export default function GroupDetail({
  group,
  members = [],
  pairings,
  canManageRoles = true,
  onToggleCoAdmin,
  onRemoveMember,
  onAddMember,
  onUpdateExclusion,
  onRunDraw,
  onOpenReveal,
}) {
  const [countdown, setCountdown] = useState(() => getCountdown(group?.exchangeDate));
  const [showQr, setShowQr] = useState(false);

  // Quick Add Participant
  const [newName, setNewName] = useState("");
  const [newNote, setNewNote] = useState("");

  // Admin Exclusion control
  const [excGiver, setExcGiver] = useState(members[0]?.name || "");
  const [excBlocked, setExcBlocked] = useState(members[1]?.name || "");

  // Admin Announcements
  const [announcements, setAnnouncements] = useState([
    {
      text: "Please finalize your Advanced Wishlist before Dec 20 so your Secret Santa can shop easily!",
      time: "Today",
      author: "Admin",
    },
  ]);
  const [announcementInput, setAnnouncementInput] = useState("");

  useEffect(() => {
    const id = setInterval(() => setCountdown(getCountdown(group?.exchangeDate)), 60000);
    return () => clearInterval(id);
  }, [group?.exchangeDate]);

  const wishlistDoneCount = members.filter(
    (m) => (m.wishlist?.products?.length || 0) > 0 || (m.note || "").trim().length > 0
  ).length;
  const wishlistPct = members.length ? Math.round((wishlistDoneCount / members.length) * 100) : 0;

  const postAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementInput.trim()) return;
    setAnnouncements([
      {
        text: announcementInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        author: "Admin",
      },
      ...announcements,
    ]);
    setAnnouncementInput("");
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddMember?.({ name: newName.trim(), note: newNote.trim() });
    setNewName("");
    setNewNote("");
  };

  const applyExclusion = (e) => {
    e.preventDefault();
    if (!excGiver || !excBlocked || excGiver === excBlocked) return;
    onUpdateExclusion?.(excGiver, excBlocked);
  };

  const currSymbol = group?.currencySymbol || "₹";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* 1. Group Overview Hero Banner (sa.jpeg inspired) */}
      <div className="gd-banner">
        <div className="gd-banner-left">
          <div className="gd-title-row">
            <h1 className="gd-title">🎄 {group?.name || "Elf Squad"}</h1>
            <span className="status-badge">
              {group?.visibility === "PUBLIC" ? "🌍 Public" : "🔒 Private"}
            </span>
          </div>

          <div className="gd-pills">
            <div className="gd-info-box">
              <span>Event Type</span>
              <strong>{(group?.eventType || "IN_PERSON").replace("_", " ")}</strong>
            </div>
            <div className="gd-info-box">
              <span>Send Gifts Until</span>
              <strong>{group?.exchangeDate || "2026-12-24"}</strong>
            </div>
            <div className="gd-info-box">
              <span>Gift Budget</span>
              <strong>{currSymbol}{group?.budget || 500}</strong>
            </div>
          </div>

          <p className="panel-sub" style={{ marginBottom: 0, maxWidth: "560px" }}>
            {group?.description || "Let's play Secret Santa this winter! Create your wishlist and get ready for the big reveal."}
          </p>
        </div>

        {/* 7. Event Countdown */}
        <div className="gd-countdown-box">
          <div className="reveal-kicker">EVENT COUNTDOWN</div>
          <div className="gd-timer">
            <div><strong>{countdown.days}</strong><span>Days</span></div>
            <div><strong>{countdown.hours}</strong><span>Hrs</span></div>
            <div><strong>{countdown.mins}</strong><span>Min</span></div>
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
            Until {group?.exchangeDate || "2026-12-24"}
          </div>
        </div>
      </div>

      {/* 6 & 8. Draw Status + Run Draw Button */}
      <div className="emerald-card">
        <div className="gd-draw-row">
          <div>
            <h2 style={{ fontSize: "1.45rem", color: "var(--gold-soft)", marginBottom: "4px" }}>
              {pairings ? "🎉 Names have been drawn!" : "Waiting to draw the names"}
            </h2>
            <p className="panel-sub" style={{ marginBottom: 0 }}>
              {pairings
                ? `All ${members.length} participants have been matched secretly.`
                : `The draw requires a minimum of 3 confirmed players (${members.length} joined).`}
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-red"
              onClick={onRunDraw}
              disabled={members.length < 3}
            >
              🪄 {pairings ? "Re-run Draw" : "Draw the Names"}
            </button>
            {pairings && (
              <button type="button" className="btn btn-gold" onClick={onOpenReveal}>
                🎁 Reveal My Match
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={() => setShowQr(!showQr)}>
              {showQr ? "Hide Invite QR" : "Invite Participants"}
            </button>
          </div>
        </div>

        {showQr && (
          <div style={{ marginTop: "16px", maxWidth: "340px" }}>
            <InviteCode code={group?.inviteCode || "SNOW26"} groupName={group?.name} />
          </div>
        )}
      </div>

      {/* 2-Column Management Grid */}
      <div className="dash-grid">
        {/* Left: Participants + Wishlist Status */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* 2. Participants */}
          <div className="emerald-card">
            <h2 className="gold-title">👥 Participants ({members.length})</h2>
            <MemberList
              members={members}
              exchangeDate={group?.exchangeDate}
              canManageRoles={canManageRoles}
              isDrawn={Boolean(pairings)}
              onToggleCoAdmin={onToggleCoAdmin}
              onRemove={canManageRoles ? onRemoveMember : undefined}
            />

            {canManageRoles && (
              <form onSubmit={handleAdd} style={{ marginTop: "12px" }}>
                <label>Quick Add Participant (Admin)</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "8px" }}>
                  <input
                    placeholder="Name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    style={{ marginBottom: 0 }}
                  />
                  <input
                    placeholder="Wishlist hint"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    style={{ marginBottom: 0 }}
                  />
                  <button type="submit" className="btn btn-gold btn-sm">+ Add</button>
                </div>
              </form>
            )}
          </div>

          {/* 3. Wishlist Status */}
          <div className="emerald-card">
            <div className="card-head-row">
              <h2 className="gold-title" style={{ marginBottom: 0 }}>📝 Wishlist Status</h2>
              <span className="status-badge">
                {wishlistDoneCount} / {members.length} Ready ({wishlistPct}%)
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${wishlistPct}%` }} />
            </div>
            <div style={{ marginTop: "10px" }}>
              {members.map((m) => {
                const ready = (m.wishlist?.products?.length || 0) > 0 || (m.note || "").trim().length > 0;
                return (
                  <div className="rule-card" key={m.name}>
                    <span>{m.name}</span>
                    <span className={`status-badge ${ready ? "" : "pending"}`}>
                      {ready ? "✅ Ready" : "⏳ Pending"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Exclusion Settings + Group Announcements */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* 4. Exclusion Settings */}
          <div className="emerald-card">
            <h2 className="gold-title">🚫 Exclusion Settings</h2>
            <div className="rule-card">
              <span>No Self-Gifting</span>
              <span className="status-badge">🔒 Always ON</span>
            </div>
            {members
              .filter((m) => m.exclude)
              .map((m) => (
                <div className="rule-card" key={`${m.name}-${m.exclude}`}>
                  <span>{m.name} ✕ {m.exclude}</span>
                  <span className="mini-tag exclude">Excluded</span>
                </div>
              ))}

            {canManageRoles && members.length >= 2 && (
              <form onSubmit={applyExclusion} style={{ marginTop: "10px" }}>
                <label>Add / Update Exclusion (Admin)</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <select value={excGiver} onChange={(e) => setExcGiver(e.target.value)}>
                    {members.map((m) => (
                      <option key={m.name} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                  <select value={excBlocked} onChange={(e) => setExcBlocked(e.target.value)}>
                    {members.map((m) => (
                      <option key={m.name} value={m.name}>Skip {m.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-ghost btn-sm btn-full">
                  Save Exclusion Rule
                </button>
              </form>
            )}
          </div>

          {/* 5. Group Announcements */}
          <div className="emerald-card">
            <h2 className="gold-title">📢 Group Announcements</h2>
            {canManageRoles && (
              <form onSubmit={postAnnouncement} style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                <input
                  placeholder="Post an update for everyone..."
                  value={announcementInput}
                  onChange={(e) => setAnnouncementInput(e.target.value)}
                  style={{ marginBottom: 0 }}
                />
                <button type="submit" className="btn btn-gold btn-sm">Post</button>
              </form>
            )}
            {announcements.map((a, i) => (
              <div className="rule-card" key={i} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                <div style={{ fontSize: "0.88rem" }}>{a.text}</div>
                <div className="rule-desc">{a.author} • {a.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}