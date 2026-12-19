export default function MessageBubble({ message, isMine, otherAvatar = "🎅" }) {
  return (
    <div
      style={{
        alignSelf: isMine ? "flex-end" : "flex-start",
        display: "flex",
        alignItems: "flex-end",
        gap: "8px",
        maxWidth: "78%",
      }}
    >
      {!isMine && (
        <div
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "50%",
            background: "rgba(110, 231, 183, 0.16)",
            border: "1px solid rgba(110, 231, 183, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.85rem",
            flexShrink: 0,
          }}
        >
          {otherAvatar}
        </div>
      )}

      <div
        style={{
          background: isMine
            ? "linear-gradient(135deg, rgba(246, 201, 94, 0.28), rgba(217, 155, 38, 0.22))"
            : "rgba(14, 42, 32, 0.94)",
          border: `1px solid ${
            isMine ? "rgba(246, 201, 94, 0.48)" : "rgba(110, 231, 183, 0.24)"
          }`,
          borderRadius: isMine ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
          padding: "9px 13px 7px",
          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.18)",
        }}
      >
        <div style={{ fontSize: "0.92rem", lineHeight: 1.45, color: "#f8fafc", wordBreak: "break-word" }}>
          {message.text}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: isMine ? "flex-end" : "flex-start",
            gap: "4px",
            fontSize: "0.67rem",
            color: isMine ? "rgba(253, 230, 138, 0.78)" : "#94a3b8",
            marginTop: "4px",
          }}
        >
          <span>{message.time}</span>
          {isMine && (
            <span style={{ color: "#6ee7b7", fontSize: "0.72rem", letterSpacing: "-1px" }} title="Delivered">
              ✓✓
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
