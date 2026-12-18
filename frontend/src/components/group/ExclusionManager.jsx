export default function ExclusionManager({ members = [] }) {
  const rules = members.filter((m) => m.exclude);
  return (
    <div>
      <div className="rule-card">
        <div>
          <strong>No Self-Gifting</strong>
          <div className="rule-desc">Participants can never draw their own name.</div>
        </div>
        <span className="status-badge">Always ON</span>
      </div>
      {rules.map((m) => (
        <div className="rule-card" key={m.name}>
          <span>{m.name} ↔ {m.exclude}</span>
          <span className="mini-tag exclude">Excluded</span>
        </div>
      ))}
    </div>
  );
}