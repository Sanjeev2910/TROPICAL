import { useState } from "react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div className="panel" style={{ maxWidth: "420px", margin: "30px auto" }}>
      <h2>🔐 Sign In</h2>
      <p className="panel-sub">Secured with Amazon Cognito.</p>
      <form onSubmit={(e) => { e.preventDefault(); onLogin?.({ email, password }); }}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn btn-gold btn-full">Sign In</button>
      </form>
    </div>
  );
}