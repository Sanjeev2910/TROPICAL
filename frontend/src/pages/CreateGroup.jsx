import { useState } from "react";
import { generateInviteCode } from "../utils/santaLogic";

const CURRENCIES = [
  { code: "INR", symbol: "₹", label: "₹ INR" },
  { code: "USD", symbol: "$", label: "$ USD" },
  { code: "EUR", symbol: "€", label: "€ EUR" },
  { code: "GBP", symbol: "£", label: "£ GBP" },
];

export default function CreateGroup({ currentUser, onCreate }) {
  const [name, setName] = useState("Elf Squad");
  const [eventType, setEventType] = useState("IN_PERSON"); // IN_PERSON | ONLINE | MAIL
  const [description, setDescription] = useState(
    "Fun winter Secret Santa gift exchange for our squad!"
  );
  const [budget, setBudget] = useState(500);
  const [currency, setCurrency] = useState("INR");
  const [exchangeDate, setExchangeDate] = useState("2026-12-24");
  const [location, setLocation] = useState("Hostel Common Room / Google Meet");
  const [participantsCount, setParticipantsCount] = useState(8);

  // Exclusion Rules
  const [noRepeatPairs, setNoRepeatPairs] = useState(true);
  const [avoidRoommates, setAvoidRoommates] = useState(false);

  // Invitation Settings
  const [visibility, setVisibility] = useState("PRIVATE"); // PRIVATE | PUBLIC | APPROVAL

  // Advanced AI Budget Option
  const [aiBudgetEnabled, setAiBudgetEnabled] = useState(true);

  const selectedCurr = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  const getAiRecommendedBudget = () => {
    const baseInr =
      eventType === "ONLINE" ? 450 : eventType === "MAIL" ? 600 : 500;
    const adjusted = participantsCount >= 10 ? baseInr - 50 : baseInr;
    if (currency === "USD") return Math.round(adjusted / 25);
    if (currency === "EUR") return Math.round(adjusted / 27);
    if (currency === "GBP") return Math.round(adjusted / 30);
    return adjusted;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newGroup = {
      group_id: `grp-${Date.now().toString(36)}`,
      name: name.trim(),
      eventType,
      description: description.trim(),
      budget: Number(budget),
      currency,
      currencySymbol: selectedCurr.symbol,
      exchangeDate,
      location: location.trim(),
      participantsCount: Number(participantsCount),
      exclusionRules: {
        noSelfGifting: true,
        noRepeatPairs,
        avoidRoommates,
      },
      visibility: visibility === "PUBLIC" ? "PUBLIC" : "PRIVATE",
      inviteSetting: visibility,
      aiBudgetEnabled,
      inviteCode: generateInviteCode(),
      adminId: currentUser?.email || "host@college.edu",
      coAdminIds: [],
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };
    onCreate?.(newGroup);
  };

  return (
    <div className="emerald-card" style={{ maxWidth: "680px", margin: "0 auto" }}>
      <h2 className="gold-title" style={{ fontSize: "1.55rem" }}>
        🎄 Create New Exchange Game
      </h2>
      <p className="panel-sub">
        Configure your Secret Santa group details, rules, and invite settings.
      </p>

      <form onSubmit={handleSubmit}>
        {/* 1. Group Name */}
        <label>Group Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Secret Santa Game"
          required
        />

        {/* 2. Event Type (Radio cards inspired by grup.jpeg) */}
        <label>Event Type — How will you exchange presents?</label>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
          {[
            {
              id: "IN_PERSON",
              title: "🎁 In person",
              desc: "Traditional Secret Santa exchange at home, hostel, college, or office.",
            },
            {
              id: "ONLINE",
              title: "💻 Online Event",
              desc: "Virtual meetup via Google Meet / Zoom with e-gifts or vouchers.",
            },
            {
              id: "MAIL",
              title: "📦 By mail",
              desc: "Friends living far away share gifts through courier delivery.",
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setEventType(opt.id)}
              className="rule-card"
              style={{
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                marginBottom: 0,
                borderColor: eventType === opt.id ? "var(--gold)" : "var(--border)",
                background:
                  eventType === opt.id
                    ? "rgba(246, 201, 94, 0.14)"
                    : "var(--card-dark)",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: "var(--text)" }}>{opt.title}</div>
                <div className="rule-desc">{opt.desc}</div>
              </div>
              <span className={`status-badge ${eventType === opt.id ? "" : "pending"}`}>
                {eventType === opt.id ? "Selected" : "Choose"}
              </span>
            </button>
          ))}
        </div>

        {/* 3. Group Description */}
        <label>Group Description</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short note visible to all participants..."
        />

        {/* 4 & 5. Maximum Budget + Currency */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: "10px" }}>
          <div>
            <label>Maximum Budget</label>
            <input
              type="number"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Currency</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 6 & 8. Exchange Date + Number of Participants */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
            <label>Exchange Date</label>
            <input
              type="date"
              value={exchangeDate}
              onChange={(e) => setExchangeDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Number of Participants</label>
            <input
              type="number"
              min="3"
              max="200"
              value={participantsCount}
              onChange={(e) => setParticipantsCount(e.target.value)}
              required
            />
          </div>
        </div>

        {/* 7. Location / Online Event */}
        <label>
          {eventType === "ONLINE"
            ? "Online Meeting Link / Platform"
            : eventType === "MAIL"
            ? "Delivery Region / Notes"
            : "Location / Venue"}
        </label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={
            eventType === "ONLINE"
              ? "e.g., Google Meet / Discord Voice"
              : "e.g., Campus Lawn / Hostel Common Room"
          }
        />

        {/* 9. Exclusion Rules */}
        <label>Exclusion Rules</label>
        <div className="rule-card" style={{ marginBottom: "8px" }}>
          <span>No Self-Gifting</span>
          <span className="status-badge">🔒 Always ON</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "14px" }}>
          <button
            type="button"
            className={`pill-toggle ${noRepeatPairs ? "active" : ""}`}
            onClick={() => setNoRepeatPairs(!noRepeatPairs)}
          >
            {noRepeatPairs ? "✅" : "○"} Avoid Repeat Pairs
          </button>
          <button
            type="button"
            className={`pill-toggle ${avoidRoommates ? "active" : ""}`}
            onClick={() => setAvoidRoommates(!avoidRoommates)}
          >
            {avoidRoommates ? "✅" : "○"} Avoid Couples / Roommates
          </button>
        </div>

        {/* 10. Invitation Settings */}
        <label>Invitation Settings</label>
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="PRIVATE">🔒 Private — Invite Code &amp; QR Only</option>
          <option value="PUBLIC">🌍 Public — Anyone with link can join</option>
          <option value="APPROVAL">👑 Admin Approval Required</option>
        </select>

        {/* Advanced Option: AI Budget Recommendation */}
        <div
          className="rule-card"
          style={{
            borderColor: aiBudgetEnabled ? "var(--gold)" : "var(--border)",
            background: aiBudgetEnabled ? "rgba(246, 201, 94, 0.12)" : "var(--card-dark)",
            cursor: "pointer",
            marginBottom: "16px",
          }}
          onClick={() => setAiBudgetEnabled(!aiBudgetEnabled)}
        >
          <div>
            <strong>
              {aiBudgetEnabled ? "✅" : "⬜"} Allow AI to recommend gift budgets based on group preferences.
            </strong>
            {aiBudgetEnabled && (
              <div className="rule-desc" style={{ color: "var(--gold-soft)", marginTop: "4px" }}>
                ✨ AI Suggests: <strong>{selectedCurr.symbol}{getAiRecommendedBudget()}</strong> per person for {participantsCount} participants ({eventType.replace("_", " ").toLowerCase()}).
              </div>
            )}
          </div>
          {aiBudgetEnabled && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                setBudget(getAiRecommendedBudget());
              }}
            >
              Apply
            </button>
          )}
        </div>

        <button type="submit" className="btn btn-red btn-full" style={{ fontSize: "1rem", padding: "13px" }}>
          🚀 Start Gift Exchange
        </button>
      </form>
    </div>
  );
}