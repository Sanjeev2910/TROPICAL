import { useState } from "react";

export default function Register({ onRegister, onSwitchToLogin, onCancel }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) {
      setError("Full name and email are required.");
      return;
    }
    if (password && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setError("");
    onRegister?.({ name: cleanName, email: cleanEmail, password });
  };

  return (
    <div className="panel" style={{ maxWidth: "420px", margin: "0 auto" }}>
      <h2 className="gold-title">✨ Create Account</h2>
      <p className="panel-sub">
        Join Secret Santa, Sorted (Amazon Cognito ready — local demo mode active).
      </p>
      <form onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Priya Sharma"
          required
        />
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@college.edu"
          required
        />
        <label>Password (min 8 chars, optional in local mode)</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        {error && (
          <p style={{ color: "var(--danger)", fontSize: "0.85rem", marginBottom: "8px" }}>
            {error}
          </p>
        )}
        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          {onCancel && (
            <button type="button" className="btn btn-ghost btn-full" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-gold btn-full">
            Register
          </button>
        </div>
      </form>
      {onSwitchToLogin && (
        <p className="panel-sub" style={{ textAlign: "center", marginTop: "12px", marginBottom: 0 }}>
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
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
            Sign In
          </button>
        </p>
      )}
    </div>
  );
}
