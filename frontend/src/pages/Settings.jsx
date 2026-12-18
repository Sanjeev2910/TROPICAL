export default function Settings() {
  return (
    <div className="panel" style={{ maxWidth: "500px", margin: "20px auto" }}>
      <h2>⚙️ Settings</h2>
      <div className="rule-card"><span>Email Notifications</span><span className="status-badge">ON</span></div>
      <div className="rule-card"><span>Currency</span><span className="status-badge pending">INR (₹)</span></div>
    </div>
  );
}