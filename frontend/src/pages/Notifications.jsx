export default function Notifications({ items = [] }) {
  return (
    <div className="panel">
      <h2>🔔 Notifications</h2>
      {items.length === 0 ? (
        <p className="panel-sub">No new notifications.</p>
      ) : (
        items.map((n, i) => (
          <div className="rule-card" key={i}>
            <span>{n.text}</span>
            <span className="rule-desc">{n.time}</span>
          </div>
        ))
      )}
    </div>
  );
}