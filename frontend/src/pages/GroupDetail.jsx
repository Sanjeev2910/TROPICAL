import { useEffect, useState } from "react";
import { playUiTone } from "../utils/uiSound";

const GROUP_NAME_KEY = "santa_custom_group_meta_v1";
const s = {
  page: { display: "flex", flexDirection: "column", gap: "18px", color: "#ecf7f1" },
  banner: { padding: "24px", borderRadius: "22px", background: "linear-gradient(135deg, rgba(22,86,61,0.95), rgba(9,32,23,0.96))", border: "1px solid rgba(246,201,94,0.32)", boxShadow: "0 18px 44px rgba(0,0,0,0.34)" },
  card: { padding: "20px 22px", borderRadius: "20px", background: "linear-gradient(160deg, rgba(16,48,36,0.82), rgba(8,26,19,0.88))", border: "1px solid rgba(255,255,255,0.09)" },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" },
  input: { padding: "10px 13px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.16)", background: "rgba(6,19,14,0.9)", color: "#ecf7f1", fontSize: "14px", outline: "none" },
  btnGold: { padding: "10px 16px", borderRadius: "999px", border: "none", background: "linear-gradient(135deg, #f6c95e, #d4a135)", color: "#092118", fontWeight: 700, fontSize: "13px", cursor: "pointer" },
  btnGhost: { padding: "8px 14px", borderRadius: "999px", border: "1px solid rgba(246,201,94,0.4)", background: "rgba(246,201,94,0.12)", color: "#f6c95e", fontWeight: 600, fontSize: "12.5px", cursor: "pointer" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", padding: "11px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" },
};

export default function GroupDetail({ group, members = [], pairings = null, isAdmin = true, canManageRoles = true, onAddMember, onRemoveMember, onToggleCoAdmin, onUpdateExclusion, onRunDraw, onNotify }) {
  const savedMeta = (() => { try { return JSON.parse(localStorage.getItem(GROUP_NAME_KEY) || "null"); } catch { return null; } })();
  const [groupName, setGroupName] = useState(savedMeta?.name || group?.name || "Elf Squad");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(groupName);
  const [budget, setBudget] = useState(savedMeta?.budget ?? group?.budget ?? 500);
  const [exchangeDate, setExchangeDate] = useState(savedMeta?.exchangeDate ?? group?.exchangeDate ?? "2026-12-24");
  const [newName, setNewName] = useState("");
  const [newNote, setNewNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [announcements, setAnnouncements] = useState(["Welcome! Please finish your wishlist before the draw."]);

  useEffect(() => { localStorage.setItem(GROUP_NAME_KEY, JSON.stringify({ name: groupName, budget: Number(budget) || 0, exchangeDate })); }, [groupName, budget, exchangeDate]);

  const withWishlist = members.filter((m) => m.wishlist).length;
  const pct = members.length ? Math.round((withWishlist / members.length) * 100) : 0;
  const daysLeft = Math.max(0, Math.ceil((new Date(exchangeDate) - new Date()) / (1000 * 60 * 60 * 24)));

  const saveGroupName = () => {
    const clean = draftName.trim();
    if (!clean) return;
    playUiTone("icon");
    setGroupName(clean);
    setEditingName(false);
    if (onNotify) onNotify(`Group renamed to "${clean}"!`);
  };

  return (
    <section style={s.page}>
      <div style={s.banner}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
          <div style={{ flex: 1, minWidth: "240px" }}>
            <div style={{ fontSize: "12px", color: "#f6c95e", fontWeight: 700, marginBottom: "8px" }}>🎄 GROUP OVERVIEW • CODE {group?.inviteCode || "SNOW26"}</div>
            {editingName ? (
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                <input value={draftName} onChange={(e) => setDraftName(e.target.value)} style={{ ...s.input, fontSize: "20px", fontWeight: 700, minWidth: "220px" }} />
                <button style={s.btnGold} onClick={saveGroupName}>Save Name</button>
                <button style={s.btnGhost} onClick={() => { setDraftName(groupName); setEditingName(false); }}>Cancel</button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <h1 style={{ margin: 0, fontSize: "30px" }}>{groupName}</h1>
                <button style={s.btnGhost} onClick={() => { playUiTone("tab"); setDraftName(groupName); setEditingName(true); }}>✏️ Rename Group</button>
              </div>
            )}
            <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#c7e7d8" }}>{group?.description || "Fun winter Secret Santa gift exchange for our squad!"}</p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <div style={{ padding: "12px 14px", borderRadius: "14px", background: "rgba(0,0,0,0.22)" }}><div style={{ fontSize: "11px", color: "#9ec4b2" }}>Gift Budget</div><input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} style={{ ...s.input, width: "96px", marginTop: "4px", padding: "6px 8px", fontWeight: 700, color: "#f6c95e" }} /></div>
            <div style={{ padding: "12px 14px", borderRadius: "14px", background: "rgba(0,0,0,0.22)" }}><div style={{ fontSize: "11px", color: "#9ec4b2" }}>Exchange Date</div><input type="date" value={exchangeDate} onChange={(e) => setExchangeDate(e.target.value)} style={{ ...s.input, marginTop: "4px", padding: "6px 8px" }} /></div>
            <div style={{ padding: "12px 14px", borderRadius: "14px", background: "rgba(0,0,0,0.22)" }}><div style={{ fontSize: "11px", color: "#9ec4b2" }}>Countdown</div><div style={{ fontSize: "20px", fontWeight: 800, color: "#f6c95e", marginTop: "4px" }}>{daysLeft} days</div></div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "12px", marginTop: "18px", flexWrap: "wrap", alignItems: "center" }}>
          <button style={s.btnGold} onClick={() => { playUiTone("icon"); if (onRunDraw) onRunDraw(); }}>🎲 {pairings ? "Re-run Draw" : "Run Draw"}</button>
          <span style={{ fontSize: "13px", color: pairings ? "#86efac" : "#f6c95e", fontWeight: 600 }}>{pairings ? "Draw Completed (Pairings Hidden 🔐)" : "Waiting for Draw (min 3 members)"}</span>
          <span style={{ fontSize: "12.5px", color: "#b6d4c6" }}>• Wishlists: {withWishlist}/{members.length} ({pct}%)</span>
        </div>
      </div>
      <div style={s.grid2}>
        <div style={s.card}>
          <h3 style={{ marginTop: 0, color: "#f6c95e" }}>👥 Participants ({members.length})</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "9px", marginBottom: "14px" }}>
            {members.map((m) => (
              <div key={m.name} style={s.row}>
                <div><strong>{m.name}</strong> <span style={{ fontSize: "11px", color: "#f6c95e" }}>({m.role})</span><div style={{ fontSize: "11.5px", color: "#9ec4b2" }}>{m.note || "No hint yet"}</div></div>
                <div style={{ display: "flex", gap: "6px" }}>
                  {canManageRoles && m.role !== "ADMIN" && <button style={s.btnGhost} onClick={() => onToggleCoAdmin && onToggleCoAdmin(m.name)}>{m.role === "CO_ADMIN" ? "Remove Co-Admin" : "Make Co-Admin"}</button>}
                  {canManageRoles && m.role !== "ADMIN" && (
                    <button
                      style={{ ...s.btnGhost, color: "#fca5a5", borderColor: "rgba(239,68,68,0.4)" }}
                      onClick={() => onRemoveMember && onRemoveMember(m.name)}
                      title={pairings ? "Handle late dropout without revealing matches" : "Remove member"}
                    >
                      {pairings ? "Dropout" : "Remove"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; playUiTone("tab"); onAddMember && onAddMember({ name: newName.trim(), note: newNote.trim() || "Surprise me!" }); setNewName(""); setNewNote(""); }} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <input placeholder="Member name" value={newName} onChange={(e) => setNewName(e.target.value)} style={{ ...s.input, flex: 1, minWidth: "120px" }} />
            <input placeholder="Gift hint" value={newNote} onChange={(e) => setNewNote(e.target.value)} style={{ ...s.input, flex: 1, minWidth: "120px" }} />
            <button type="submit" style={s.btnGold}>+ Add</button>
          </form>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={s.card}>
            <h3 style={{ marginTop: 0, color: "#f6c95e" }}>🚫 Exclusion Settings</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {members.map((m) => (
                <div key={m.name} style={s.row}>
                  <span style={{ fontSize: "13px" }}><strong>{m.name}</strong> won't gift:</span>
                  <select value={m.exclude || ""} onChange={(e) => onUpdateExclusion && onUpdateExclusion(m.name, e.target.value)} style={s.input}>
                    <option value="">None</option>
                    {members.filter((x) => x.name !== m.name).map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
          <div style={s.card}>
            <h3 style={{ marginTop: 0, color: "#f6c95e" }}>📢 Group Announcements</h3>
            <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
              <input placeholder="Post update to group..." value={announcement} onChange={(e) => setAnnouncement(e.target.value)} style={{ ...s.input, flex: 1 }} />
              <button type="button" style={s.btnGold} onClick={() => { if (!announcement.trim()) return; playUiTone("icon"); setAnnouncements((prev) => [announcement.trim(), ...prev]); setAnnouncement(""); }}>Post</button>
            </div>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#c7e7d8" }}>
              {announcements.map((a, i) => <li key={i} style={{ marginBottom: "6px" }}>{a}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
