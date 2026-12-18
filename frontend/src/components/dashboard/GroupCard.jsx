export default function GroupCard({ group, onOpen }) {
  return (
    <div className="panel" style={{ cursor: "pointer" }} onClick={() => onOpen?.(group)}>
      <h3>🎄 {group.name}</h3>
      <p className="panel-sub">
        {group.memberCount} members • Budget ₹{group.budget} • Code: {group.inviteCode}
      </p>
      <span className={`status-badge ${group.status === "DRAWN" ? "" : "pending"}`}>
        {group.status === "DRAWN" ? "Draw Completed" : "Draw Pending"}
      </span>
    </div>
  );
}