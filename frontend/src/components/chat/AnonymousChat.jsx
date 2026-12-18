import { useState } from "react";
import MessageBubble from "./MessageBubble";

export default function AnonymousChat() {
  const [messages, setMessages] = useState([
    { text: "Hey! Any hint about your favorite snack?", time: "Now", isMine: false },
  ]);
  const [text, setText] = useState("");

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMessages([...messages, { text: text.trim(), time: "Just now", isMine: true }]);
    setText("");
  };

  return (
    <div className="panel">
      <h2>💬 Anonymous Secret Santa Chat</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", margin: "14px 0" }}>
        {messages.map((m, i) => (
          <MessageBubble key={i} message={m} isMine={m.isMine} />
        ))}
      </div>
      <form onSubmit={send} style={{ display: "flex", gap: "8px" }}>
        <input
          placeholder="Send an anonymous message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ marginBottom: 0 }}
        />
        <button type="submit" className="btn btn-gold">Send</button>
      </form>
    </div>
  );
}