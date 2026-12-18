import { useState } from "react";

export default function Login({
  initialName = "",
  initialEmail = "",
  onLogin,
  onSwitchToRegister,
  onCancel,
}) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanName = name.trim() || cleanEmail.split("@")[0] || "Member";
    if (!cleanEmail) return;
    onLogin?.({ name: cleanName, email: cleanEmail, password });
  };

  return (
    <div className="panel" style={{ maxWidth: "420px", margin: "0 auto" }}>
      <h2 className="gold-title">🔐 Sign In</h2>
      <p className="panel-sub">
        Secured with Amazon Cognito (uses local demo mode when AWS API isn&apos;t configured).
      </p>
      <form onSubmit={handleSubmit}>
        <label>Display Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Himanshu"
        />
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@college.edu"
          required
        />
        <label>Password (optional in local mode)</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          {onCancel && (
            <button type="button" className="btn btn-ghost btn-full" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-gold btn-full">
            Sign In
          </button>
        </div>
      </form>
      {onSwitchToRegister && (
        <p className="panel-sub" style={{ textAlign: "center", marginTop: "12px", marginBottom: 0 }}>
          New here?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            style={{
              background: "none",
              border: "none",
              color: "var(--gold)",
              cursor: "pointer",
              textDecoration: "underline",
              padding: 0,
              font: "inherit",
            }}
          >
            Create Account
          </button>
        </p>
      )}
    </div>
  );
}
