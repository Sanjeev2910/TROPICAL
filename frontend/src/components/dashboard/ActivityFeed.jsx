export default function ActivityFeed({ items = [] }) {
  return (
    <div className="panel">
      <h3>Recent Activity</h3>
      {items.length === 0 ? (
        <p className="panel-sub" style={{ marginTop: "8px" }}>No recent activity yet.</p>
      ) : (
        items.map((item, i) => (
          <div className="rule-card" key={i}>
            <span>{item.message}</span>
            <span className="rule-desc">{item.time}</span>
          </div>
        ))
      )}
    </div>
  );
}