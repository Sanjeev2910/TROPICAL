import { useState } from "react";

export default function CreateGroup({ onCreate }) {
  const [name, setName] = useState("");
  const [budget, setBudget] = useState(500);
  return (
    <div className="panel" style={{ maxWidth: "520px", margin: "20px auto" }}>
      <h2>🎄 Create Secret Santa Group</h2>
      <form onSubmit={(e) => { e.preventDefault(); onCreate?.({ name, budget: Number(budget) }); }}>
        <label>Group Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Winter Hostel Squad 2026" required />
        <label>Budget Limit (INR ₹)</label>
        <input type="number" min="100" value={budget} onChange={(e) => setBudget(e.target.value)} />
        <button type="submit" className="btn btn-red btn-full">Create Group</button>
      </form>
    </div>
  );
}