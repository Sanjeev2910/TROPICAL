export default function MemberList({ members, onRemove }) {
  return (
    <div>
      {members.map((m) => (
        <div className="member-item" key={m.name}>
          <div className="member-left">
            <div className="avatar">{m.name[0].toUpperCase()}</div>
            <div>
              <strong>{m.name}</strong>
              <div className="mini-tags">
                {(m.interests || []).map((t) => (
                  <span className="mini-tag" key={t}>{t}</span>
                ))}
                {m.exclude && <span className="mini-tag exclude">Exclude: {m.exclude}</span>}
              </div>
            </div>
          </div>
          <div>
            <span className="ready-text">Ready</span>
            {onRemove && (
              <button className="remove-link" onClick={() => onRemove(m.name)}>✕</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}