import { useState } from "react";

export default function Register({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div className="panel" style={{ maxWidth: "420px", margin: "30px auto" }}>
      <h2>✨ Create Account</h2>
      <p className="panel-sub">Join Secret Santa, Sorted.</p>
      <form onSubmit={(e) => { e.preventDefault(); onRegister?.({ name, email, password }); }}>
        <label>Full Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required />
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn btn-red btn-full">Register</button>
      </form>
    </div>
  );
}