import { useState } from "react";
import { generateInviteCode } from "../utils/santaLogic";

export default function CreateGroup({ currentUser, onCreate }) {
  const [name, setName] = useState("Elf Squad");
  const [visibility, setVisibility] = useState("PRIVATE"); // PRIVATE | PUBLIC
  const [budget, setBudget] = useState(500);
  const [exchangeDate, setExchangeDate] = useState("2026-12-24");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newGroup = {
      group_id: `grp-${Date.now().toString(36)}`,
      name: name.trim(),
      visibility,
      budget: Number(budget),
      exchangeDate,
      inviteCode: generateInviteCode(),
      adminId: currentUser?.email || "host@college.edu",
      coAdminIds: [],
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };
    onCreate?.(newGroup);
  };

  return (
    <div className="emerald-card" style={{ maxWidth: "540px", margin: "20px auto" }}>
      <h2 className="gold-title">🎄 Create Smart Group</h2>
      <p className="panel-sub">Set privacy, budget, and exchange date for your squad.</p>

      <form onSubmit={handleSubmit}>
        <label>Group Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Elf Squad"
          required
        />

        <label>Group Privacy</label>
        <div className="toggle-row">
          <button
            type="button"
            className={`pill-toggle ${visibility === "PRIVATE" ? "active" : ""}`}
            onClick={() => setVisibility("PRIVATE")}
          >
            🔒 Private (Invite Only)
          </button>
          <button
            type="button"
            className={`pill-toggle ${visibility === "PUBLIC" ? "active" : ""}`}
            onClick={() => setVisibility("PUBLIC")}
          >
            🌍 Public (Open Join)
          </button>
        </div>

        <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div>
            <label>Group Budget (₹ INR)</label>
            <input
              type="number"
              min="100"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Exchange Date</label>
            <input
              type="date"
              value={exchangeDate}
              onChange={(e) => setExchangeDate(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn btn-gold btn-full" style={{ marginTop: "6px" }}>
          + Create Group
        </button>
      </form>
    </div>
  );
}