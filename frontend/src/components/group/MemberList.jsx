export default function MemberList({
  members = [],
  exchangeDate = "2026-12-24",
  canManageRoles = true,
  isDrawn = false,
  onToggleCoAdmin,
  onRemove,
}) {
  const roleLabel = (role) => {
    if (role === "ADMIN") return "👑 Admin";
    if (role === "CO_ADMIN") return "⭐ Co-Admin";
    return "Member";
  };

  return (
    <div>
      {members.map((m) => {
        const role = m.role || "MEMBER";
        return (
          <div className="member-item" key={m.name}>
            <div className="member-left">
              <div className="avatar">{m.name[0].toUpperCase()}</div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <strong>{m.name}</strong>
                  <span className={`role-chip role-${role.toLowerCase()}`}>
                    {roleLabel(role)}
                  </span>
                </div>
                <div className="rule-desc">Exchange date: {exchangeDate}</div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {canManageRoles && role !== "ADMIN" && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => onToggleCoAdmin?.(m.name)}
                >
                  {role === "CO_ADMIN" ? "Remove Co-Admin" : "Make Co-Admin"}
                </button>
              )}
              {role !== "ADMIN" && onRemove && (
                <button
                  className="remove-link"
                  onClick={() => onRemove(m.name)}
                  title={
                    isDrawn
                      ? "Handle late dropout without revealing matches"
                      : "Remove member"
                  }
                >
                  {isDrawn ? "Dropout" : "✕"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}