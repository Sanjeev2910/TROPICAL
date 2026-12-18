export default function MessageBubble({ message, isMine }) {
  const role = (message.sender_role || (isMine ? "SANTA" : "RECEIVER")).toUpperCase();
  const isSanta = role === "SANTA";
  const label = isSanta ? "🎅 Santa" : "🎁 Receiver";

  return (
    <div
      style={{
        alignSelf: isMine ? "flex-end" : "flex-start",
        display: "flex",
        flexDirection: "column",
        alignItems: isMine ? "flex-end" : "flex-start",
        maxWidth: "75%",
      }}
    >
      <span
        style={{
          fontSize: "0.7rem",
          fontWeight: 600,
          color: isMine ? "#fde68a" : "#6ee7b7",
          marginBottom: "3px",
          padding: "0 4px",
        }}
      >
        {label} {isMine ? "(You)" : ""}
      </span>
      <div
        style={{
          background: isMine ? "rgba(246, 201, 94, 0.22)" : "rgba(15, 44, 34, 0.92)",
          border: `1px solid ${isMine ? "rgba(246, 201, 94, 0.45)" : "rgba(110, 231, 183, 0.35)"}`,
          borderRadius: isMine ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
          padding: "9px 13px",
        }}
      >
        <div style={{ fontSize: "0.9rem", lineHeight: 1.4 }}>{message.text}</div>
        <div
          style={{
            fontSize: "0.68rem",
            color: "#94a3b8",
            marginTop: "4px",
            textAlign: isMine ? "right" : "left",
          }}
        >
          {message.time}
        </div>
      </div>
    </div>
  );
}
