export default function Notifications({ items = [], onClear }) {
  return (
    <div className="panel">
      <div className="card-head-row" style={{ marginBottom: "12px" }}>
        <h2 style={{ marginBottom: 0 }}>🔔 Notifications ({items.length})</h2>
        {items.length > 0 && onClear && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
            Clear All
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="panel-sub">All caught up — no new notifications.</p>
      ) : (
        items.map((n, i) => (
          <div className="rule-card" key={`${n.text}-${i}`}>
            <span>{n.text}</span>
            <span className="rule-desc" style={{ whiteSpace: "nowrap" }}>{n.time}</span>
          </div>
        ))
      )}
    </div>
  );
}
