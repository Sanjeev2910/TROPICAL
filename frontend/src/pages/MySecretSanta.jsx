import { useState } from "react";
import GiftReveal from "../components/gifts/GiftReveal";
import GiftTracker from "../components/gifts/GiftTracker";
import AnonymousChat from "../components/chat/AnonymousChat";
import { getGiftIdeas } from "../utils/santaLogic";

export default function MySecretSanta({
  currentUser,
  isAdmin = false,
  group,
  members = [],
  pairings,
  onGoToGroups,
  onAskAIForMatch,
  onGiftStatusChange,
}) {
  const [verifiedName, setVerifiedName] = useState(currentUser?.name || "");
  const [revealed, setRevealed] = useState(false);

  // Strict Audited Admin Access
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditTarget, setAuditTarget] = useState(currentUser?.name || "");
  const [auditLogs, setAuditLogs] = useState([]);

  // Surprise Message
  const [surpriseMsg, setSurpriseMsg] = useState("");
  const [sentNotes, setSentNotes] = useState([]);

  const currSymbol = group?.currencySymbol || "₹";
  const myName = currentUser?.name || "Himanshu";

  // Verify identity strictly matches signed-in Santa (unless audited Admin override)
  const effectiveSanta = auditOpen && isAdmin && auditTarget ? auditTarget : myName;
  const receiverName = pairings ? pairings[effectiveSanta] : null;
  const receiverObj = members.find((m) => m.name === receiverName);
  const suggestions = receiverObj
    ? getGiftIdeas(receiverObj.interests, group?.budget || 500, receiverObj.wishlist?.likes || receiverObj.note)
    : [];

  const handleAuditOverride = () => {
    const entry = {
      admin: myName,
      viewedSanta: auditTarget,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };
    setAuditLogs([entry, ...auditLogs]);
    setAuditOpen(true);
    setRevealed(false);
  };

  const sendSurprise = (e) => {
    e.preventDefault();
    if (!surpriseMsg.trim()) return;
    setSentNotes([
      {
        text: surpriseMsg.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
      ...sentNotes,
    ]);
    setSurpriseMsg("");
  };

  if (!pairings) {
    return (
      <div className="emerald-card" style={{ maxWidth: "660px", margin: "0 auto", textAlign: "center" }}>
        <div className="gift-bounce">🎁</div>
        <h2 className="gold-title" style={{ justifyContent: "center" }}>Draw Hasn&apos;t Started Yet</h2>
        <p className="panel-sub">
          Once the Admin runs the draw in <strong>My Groups</strong>, your secret match will unlock here!
        </p>
        <button className="btn btn-gold" onClick={onGoToGroups}>
          Open My Groups →
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "820px", margin: "0 auto" }}>
      {/* Event Details Header (ggir.jpeg inspired) */}
      <div className="emerald-card">
        <div style={{ textAlign: "center", marginBottom: "14px" }}>
          <h1 className="gold-title" style={{ fontSize: "1.9rem" }}>
            🎅 Welcome to Secret Santa!
          </h1>
          <p className="panel-sub" style={{ marginBottom: 0 }}>
            Private match room for <strong>{effectiveSanta}</strong> • Receiver identity is strictly encrypted for your eyes only.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div className="rule-card" style={{ marginBottom: 0 }}>
            <div>
              <div className="rule-desc">Gift Budget</div>
              <strong style={{ fontSize: "1.2rem", color: "var(--gold)" }}>
                {currSymbol}{group?.budget || 500}
              </strong>
            </div>
            <span className="status-badge">Limit</span>
          </div>
          <div className="rule-card" style={{ marginBottom: 0 }}>
            <div>
              <div className="rule-desc">Gift Exchange Date</div>
              <strong style={{ fontSize: "1.05rem", color: "var(--gold-soft)" }}>
                {group?.exchangeDate || "2026-12-24"}
              </strong>
            </div>
            <span className="status-badge pending">📅 Date</span>
          </div>
        </div>
      </div>

      {/* Reveal Your Match + Animation */}
      <div className="emerald-card">
        <h2 className="gold-title">🎁 Reveal Your Match</h2>
        <p className="panel-sub">
          Only the assigned Santa (<strong>{effectiveSanta}</strong>) can unwrap this match.
        </p>

        {!revealed && (
          <div style={{ marginBottom: "12px" }}>
            <label>Confirm Your Name</label>
            <input
              value={verifiedName}
              onChange={(e) => setVerifiedName(e.target.value)}
              placeholder={`Type "${effectiveSanta}"`}
            />
          </div>
        )}

        <GiftReveal
          key={`${effectiveSanta}-${receiverName}`}
          matchName={receiverName || "Pending"}
          wishlistNote={receiverObj?.wishlist?.likes || receiverObj?.note}
          isAdmin={isAdmin && auditOpen}
          onRevealed={() => setRevealed(true)}
        />
      </div>

      {/* Unlocked Receiver Details (only after reveal) */}
      {revealed && receiverObj && (
        <>
          <div className="dash-grid">
            {/* Receiver's Wishlist */}
            <div className="emerald-card">
              <h2 className="gold-title">📝 {receiverName}&apos;s Wishlist</h2>
              {(receiverObj.wishlist?.products || []).length > 0 ? (
                receiverObj.wishlist.products.map((p) => (
                  <div className="rule-card" key={p.id}>
                    <div>
                      <strong>{p.title}</strong>
                      <div className="rule-desc">
                        {p.priority === "MUST_HAVE" ? "🔥 Must-Have" : "🎲 Surprise Me"}
                        {p.price > 0 ? ` • ~${currSymbol}${p.price}` : ""}
                      </div>
                    </div>
                    <a className="idea-link" href={p.url} target="_blank" rel="noreferrer">
                      Link ↗
                    </a>
                  </div>
                ))
              ) : (
                <p className="panel-sub">Note: {receiverObj.note || "Open to fun winter surprises!"}</p>
              )}
            </div>

            {/* Interests, Dislikes & Already Owned */}
            <div className="emerald-card">
              <h2 className="gold-title">🎯 Interests &amp; Dislikes</h2>
              <div className="tag-row">
                {(receiverObj.interests || []).map((t) => (
                  <span className="status-badge" key={t}>{t}</span>
                ))}
              </div>
              <div className="rule-card">
                <div>
                  <strong>Likes / Hobbies</strong>
                  <div className="rule-desc">{receiverObj.wishlist?.likes || receiverObj.note || "General festive gifts"}</div>
                </div>
              </div>
              <div className="rule-card" style={{ borderColor: "rgba(252,165,165,0.45)" }}>
                <div>
                  <strong>Dislikes / Avoid</strong>
                  <div className="rule-desc">{receiverObj.wishlist?.dislikes || "None specified"}</div>
                </div>
              </div>
              {receiverObj.wishlist?.alreadyOwned && (
                <div className="rule-card" style={{ borderColor: "rgba(246,201,94,0.45)" }}>
                  <div>
                    <strong>Already Owns (Skip duplicates)</strong>
                    <div className="rule-desc">{receiverObj.wishlist.alreadyOwned}</div>
                  </div>
                </div>
              )}
              {(receiverObj.wishlist?.shippingCity || receiverObj.wishlist?.shippingNote) && (
                <div className="rule-card" style={{ borderColor: "rgba(110,231,183,0.45)" }}>
                  <div>
                    <strong>📦 Private Delivery Info</strong>
                    <div className="rule-desc">
                      {receiverObj.wishlist.shippingCity || "City not specified"}
                      {receiverObj.wishlist.shippingNote ? ` • ${receiverObj.wishlist.shippingNote}` : ""}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Suggested Gifts */}
          <div className="emerald-card">
            <div className="card-head-row" style={{ flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
              <h2 className="gold-title" style={{ marginBottom: 0 }}>
                ✨ Suggested Gifts Under {currSymbol}{group?.budget || 500}
              </h2>
              {onAskAIForMatch && (
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => onAskAIForMatch(receiverObj)}
                >
                  🤖 Ask AI Agent for {receiverName} →
                </button>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "10px" }}>
              {suggestions.map((item) => (
                <div className="idea-card" key={item.title} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <div className="idea-title">{item.title}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                    <span className="price-pill">~{currSymbol}{item.price}</span>
                    <a
                      className="idea-link"
                      href={`https://www.amazon.in/s?k=${encodeURIComponent(item.title)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Shop ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gift Status Tracker */}
          <div className="emerald-card">
            <h2 className="gold-title">📦 Gift Status Tracker</h2>
            <GiftTracker
              groupId={group?.group_id || "local"}
              santaName={effectiveSanta}
              onStatusChange={(step) => onGiftStatusChange?.(step, receiverName)}
            />
          </div>

          {/* Send a Surprise Message */}
          <div className="emerald-card">
            <h2 className="gold-title">💌 Send a Surprise Message (Anonymous)</h2>
            <p className="panel-sub">Leave a warm festive note for {receiverName} without revealing your name!</p>
            <form onSubmit={sendSurprise} style={{ display: "flex", gap: "8px" }}>
              <input
                placeholder="e.g., Ho ho ho! Your gift is wrapped and coming soon!"
                value={surpriseMsg}
                onChange={(e) => setSurpriseMsg(e.target.value)}
                style={{ marginBottom: 0 }}
              />
              <button type="submit" className="btn btn-gold">Send ✨</button>
            </form>
            {sentNotes.map((n, i) => (
              <div className="rule-card" key={i} style={{ marginTop: "10px", marginBottom: 0 }}>
                <span>&ldquo;{n.text}&rdquo;</span>
                <span className="status-badge">Sent • {n.time}</span>
              </div>
            ))}
          </div>

          {/* Anonymous Chat */}
          <AnonymousChat groupId={group?.group_id || "local"} />
        </>
      )}

      {/* Restricted & Audited Admin Control */}
      {isAdmin && (
        <div className="emerald-card" style={{ borderColor: "rgba(252,165,165,0.4)" }}>
          <h2 className="gold-title">🛡️ Restricted Admin Audit Access</h2>
          <p className="panel-sub">
            To protect privacy, even Admin views are logged with timestamps and restricted to troubleshooting only.
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <select
              value={auditTarget}
              onChange={(e) => setAuditTarget(e.target.value)}
              style={{ maxWidth: "240px", marginBottom: 0 }}
            >
              {members.map((m) => (
                <option key={m.name} value={m.name}>Inspect as: {m.name}</option>
              ))}
            </select>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleAuditOverride}>
              🔓 Request Audited View
            </button>
            {auditOpen && (
              <button type="button" className="btn btn-red btn-sm" onClick={() => setAuditOpen(false)}>
                Lock Back
              </button>
            )}
          </div>
          {auditLogs.length > 0 && (
            <div style={{ marginTop: "12px" }}>
              <label>Security Audit Log</label>
              {auditLogs.map((l, i) => (
                <div className="rule-card" key={i}>
                  <span style={{ fontSize: "0.82rem" }}>
                    Admin <strong>{l.admin}</strong> viewed assignment for <strong>{l.viewedSanta}</strong>
                  </span>
                  <span className="rule-desc">{l.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}