import { useEffect, useRef, useState } from "react";
import { api, isApiConfigured } from "../../services/api";
import MessageBubble from "./MessageBubble";

const DEFAULT_MESSAGES = [
  { text: "Hey! Any hint about your favorite snack?", time: "Now", sender_role: "SANTA" },
];

export default function AnonymousChat({ groupId = "local", threadId = "general", onMessageSent }) {
  const storageKey = `sss_chat_${groupId}_${threadId}`;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (Array.isArray(saved) && saved.length > 0) {
        return saved.map((m) => ({
          ...m,
          sender_role: (m.sender_role || (m.isMine ? "SANTA" : "RECEIVER")).toUpperCase(),
        }));
      }
      return DEFAULT_MESSAGES;
    } catch {
      return DEFAULT_MESSAGES;
    }
  });
  const [text, setText] = useState("");
  const [senderRole, setSenderRole] = useState("SANTA");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [storageKey, messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, senderRole]);

  useEffect(() => {
    if (!isApiConfigured || !groupId) return;
    let active = true;
    api
      .getMessages(groupId, threadId)
      .then((data) => {
        if (active && Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(
            data.messages.map((m) => ({
              text: m.text,
              time: m.created_at
                ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : "Now",
              sender_role: (m.sender_role || "SANTA").toUpperCase(),
            }))
          );
        }
      })
      .catch(() => {
        // Keep local messages when backend is unavailable or unauthenticated
      });
    return () => {
      active = false;
    };
  }, [groupId, threadId]);

  const send = async (e) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText || sending) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const nextMsg = { text: cleanText, time: nowLabel, sender_role: senderRole };
    setMessages((prev) => [...prev, nextMsg]);
    setText("");

    if (isApiConfigured && groupId) {
      setSending(true);
      try {
        await api.sendMessage(groupId, {
          thread_id: threadId,
          text: cleanText,
          sender_role: senderRole,
        });
      } catch {
        // Message remains saved locally if backend call fails
      } finally {
        setSending(false);
      }
    }

    onMessageSent?.(cleanText, senderRole);
  };

  const clearChat = () => {
    setMessages(DEFAULT_MESSAGES);
    localStorage.removeItem(storageKey);
  };

  return (
    <div className="panel">
      <div className="card-head-row" style={{ flexWrap: "wrap", gap: "8px" }}>
        <h2 style={{ marginBottom: 0 }}>💬 Anonymous Secret Santa Chat</h2>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`btn btn-sm ${senderRole === "SANTA" ? "btn-gold" : "btn-ghost"}`}
            onClick={() => setSenderRole("SANTA")}
          >
            🎅 As Santa
          </button>
          <button
            type="button"
            className={`btn btn-sm ${senderRole === "RECEIVER" ? "btn-gold" : "btn-ghost"}`}
            onClick={() => setSenderRole("RECEIVER")}
          >
            🎁 As Receiver
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={clearChat}
            title="Clear chat history"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      <p className="panel-sub" style={{ marginTop: "6px" }}>
        Viewing as <strong>{senderRole === "SANTA" ? "🎅 Santa" : "🎁 Receiver"}</strong> — your
        messages appear on the <strong>right</strong>, replies on the <strong>left</strong>.
        {isApiConfigured ? " Synced with AWS DynamoDB." : " (Saved locally in this browser.)"}
      </p>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          margin: "14px 0",
          maxHeight: "420px",
          overflowY: "auto",
          paddingRight: "4px",
        }}
      >
        {messages.map((m, i) => (
          <MessageBubble
            key={`${m.time}-${m.sender_role}-${i}`}
            message={m}
            isMine={(m.sender_role || "SANTA").toUpperCase() === senderRole}
          />
        ))}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} style={{ display: "flex", gap: "8px" }}>
        <input
          placeholder={`Send an anonymous message as ${senderRole === "SANTA" ? "Santa" : "Receiver"}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ marginBottom: 0 }}
        />
        <button type="submit" className="btn btn-gold" disabled={sending}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}
