export default function MessageBubble({ message, isMine }) {
  return (
    <div
      style={{
        alignSelf: isMine ? "flex-end" : "flex-start",
        background: isMine ? "rgba(245,185,66,0.22)" : "rgba(30,41,59,0.85)",
        border: "1px solid rgba(148,163,184,0.25)",
        borderRadius: "12px",
        padding: "8px 12px",
        maxWidth: "75%",
      }}
    >
      <div style={{ fontSize: "0.88rem" }}>{message.text}</div>
      <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "3px" }}>{message.time}</div>
    </div>
  );
}