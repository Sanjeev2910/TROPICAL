export default function EventCard({ title, date, description }) {
  return (
    <div className="rule-card">
      <div>
        <strong>{title}</strong>
        <div className="rule-desc">{description}</div>
      </div>
      <span className="status-badge pending">{date}</span>
    </div>
  );
}