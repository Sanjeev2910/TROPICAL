import { useEffect, useRef, useState } from "react";
import { api, isApiConfigured } from "../../services/api";
import MessageBubble from "./MessageBubble";

const THREADS = [
  {
    id: "to-giftee",
    label: "My Giftee",
    subtitle: "You are their Secret Santa",
    myRole: "SANTA",
    otherName: "Your Giftee",
    otherAvatar: "🎁",
    seed: [
      {
        text: "Hey! Thanks for the cool wishlist — excited to pick your gift! 🎄",
        time: "10:12 am",
        sender_role: "SANTA",
      },
      {
        text: "Yay thank you Santa! Feel free to ask if you need any hint 😊",
        time: "10:14 am",
        sender_role: "RECEIVER",
      },
    ],
  },
  {
    id: "from-santa",
    label: "My Secret Santa",
    subtitle: "Anonymous — identity hidden",
    myRole: "RECEIVER",
    otherName: "Secret Santa",
    otherAvatar: "🎅",
    seed: [
      {
        text: "Ho ho ho! Quick hint before I order — sweet or savory snacks?",
        time: "09:45 am",
        sender_role: "SANTA",
      },
    ],
  },
];

function readThreadMessages(storageKey, seed) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.map((m) => ({
        text: m.text,
        time: m.time || "Now",
        sender_role: (m.sender_role || "SANTA").toUpperCase(),
      }));
    }
  } catch {
    // Fallback to seed below
  }
  return seed;
}

export default function AnonymousChat({ groupId = "local", onMessageSent }) {
  const [activeThreadId, setActiveThreadId] = useState(THREADS[0].id);
  const activeThread = THREADS.find((t) => t.id === activeThreadId) || THREADS[0];

  const getKey = (tid) => `sss_chat_v2_${groupId}_${tid}`;

  const [threadsData, setThreadsData] = useState(() => {
    const map = {};
    for (const t of THREADS) {
      map[t.id] = readThreadMessages(getKey(t.id), t.seed);
    }
    return map;
  });

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const messages = threadsData[activeThread.id] || activeThread.seed;

  // Persist active thread changes
  useEffect(() => {
    localStorage.setItem(getKey(activeThread.id), JSON.stringify(messages));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeThread.id, messages, groupId]);

  // Real-time sync across multiple browser tabs in local mode
  useEffect(() => {
    const onStorage = (e) => {
      for (const t of THREADS) {
        if (e.key === getKey(t.id)) {
          setThreadsData((prev) => ({
            ...prev,
            [t.id]: readThreadMessages(getKey(t.id), t.seed),
          }));
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  // Auto-poll AWS DynamoDB every 4s when connected to live backend
  useEffect(() => {
    if (!isApiConfigured || !groupId) return;
    let active = true;

    const load = () => {
      api
        .getMessages(groupId, activeThread.id)
        .then((data) => {
          if (active && Array.isArray(data.messages) && data.messages.length > 0) {
            const mapped = data.messages.map((m) => ({
              text: m.text,
              time: m.created_at
                ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : "Now",
              sender_role: (m.sender_role || "SANTA").toUpperCase(),
            }));
            setThreadsData((prev) => ({ ...prev, [activeThread.id]: mapped }));
          }
        })
        .catch(() => {
          // Stay on local cached messages silently
        });
    };

    load();
    const id = setInterval(load, 4000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [groupId, activeThread.id]);

  // Auto-scroll to latest message
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, activeThread.id]);

  const send = async (e) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText || sending) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const nextMsg = {
      text: cleanText,
      time: nowLabel,
      sender_role: activeThread.myRole,
    };

    setThreadsData((prev) => ({
      ...prev,
      [activeThread.id]: [...(prev[activeThread.id] || []), nextMsg],
    }));
    setText("");

    if (isApiConfigured && groupId) {
      setSending(true);
      try {
        await api.sendMessage(groupId, {
          thread_id: activeThread.id,
          text: cleanText,
          sender_role: activeThread.myRole,
        });
      } catch {
        // Remains saved locally if backend call fails
      } finally {
        setSending(false);
      }
    }

    onMessageSent?.(cleanText, activeThread.myRole);
  };

  const clearThread = () => {
    localStorage.removeItem(getKey(activeThread.id));
    setThreadsData((prev) => ({ ...prev, [activeThread.id]: activeThread.seed }));
  };

  return (
    <div
      className="emerald-card chat-shell"
      style={{
        padding: 0,
        overflow: "hidden",
      }}
    >
      {/* Left Conversation List (WhatsApp / Telegram style) */}
      <aside
        style={{
          borderRight: "1px solid var(--border)",
          background: "rgba(6, 20, 15, 0.55)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "16px", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ fontSize: "1.05rem", color: "var(--gold-soft)", marginBottom: "2px" }}>
            💬 Anonymous Chats
          </h2>
          <div style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
            Real names stay hidden 🔒
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "8px" }}>
          {THREADS.map((t) => {
            const list = threadsData[t.id] || t.seed;
            const last = list[list.length - 1];
            const isActive = t.id === activeThread.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveThreadId(t.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  width: "100%",
                  textAlign: "left",
                  padding: "11px 10px",
                  borderRadius: "12px",
                  border: isActive ? "1px solid rgba(246, 201, 94, 0.45)" : "1px solid transparent",
                  background: isActive ? "rgba(246, 201, 94, 0.14)" : "transparent",
                  color: "var(--text)",
                  cursor: "pointer",
                  transition: "background 0.18s ease",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "38px",
                    height: "38px",
                    borderRadius: "50%",
                    background: "rgba(110, 231, 183, 0.14)",
                    border: "1px solid rgba(110, 231, 183, 0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.1rem",
                    flexShrink: 0,
                  }}
                >
                  {t.otherAvatar}
                  <span
                    style={{
                      position: "absolute",
                      bottom: 1,
                      right: 1,
                      width: "9px",
                      height: "9px",
                      borderRadius: "50%",
                      background: "#34d399",
                      border: "2px solid #081813",
                    }}
                  />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                    <strong style={{ fontSize: "0.88rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {t.label}
                    </strong>
                    <span style={{ fontSize: "0.66rem", color: "var(--muted)", flexShrink: 0 }}>
                      {last?.time || ""}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--muted)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      marginTop: "2px",
                    }}
                  >
                    {last?.sender_role === t.myRole ? "You: " : ""}
                    {last?.text || t.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: "auto", padding: "12px", fontSize: "0.72rem", color: "var(--muted)", borderTop: "1px solid var(--border)" }}>
          {isApiConfigured
            ? "🟢 Live sync via AWS DynamoDB (4s poll)."
            : "🔒 Local mode — real-time across open tabs in this browser."}
        </div>
      </aside>

      {/* Right Active Chat Window */}
      <section style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Chat Header */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 18px",
            borderBottom: "1px solid var(--border)",
            background: "rgba(9, 28, 21, 0.72)",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(110, 231, 183, 0.14)",
                border: "1px solid rgba(110, 231, 183, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.1rem",
              }}
            >
              {activeThread.otherAvatar}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{activeThread.otherName}</div>
              <div style={{ fontSize: "0.73rem", color: "#6ee7b7", display: "flex", alignItems: "center", gap: "5px" }}>
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34d399" }} />
                {activeThread.subtitle}
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={clearThread} title="Reset conversation">
            🗑️ Clear
          </button>
        </header>

        {/* Messages Area */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            padding: "16px 18px",
            overflowY: "auto",
            maxHeight: "380px",
            background:
              "radial-gradient(circle at 20% 20%, rgba(110, 231, 183, 0.04), transparent 45%), radial-gradient(circle at 80% 80%, rgba(246, 201, 94, 0.04), transparent 45%)",
          }}
        >
          <div style={{ alignSelf: "center", marginBottom: "4px" }}>
            <span
              style={{
                fontSize: "0.68rem",
                padding: "3px 10px",
                borderRadius: "999px",
                background: "rgba(255, 255, 255, 0.06)",
                color: "var(--muted)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              Today • Anonymous Encrypted Thread
            </span>
          </div>

          {messages.map((m, i) => (
            <MessageBubble
              key={`${m.time}-${m.sender_role}-${i}`}
              message={m}
              isMine={(m.sender_role || "SANTA").toUpperCase() === activeThread.myRole}
              otherAvatar={activeThread.otherAvatar}
            />
          ))}
          <div ref={endRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={send}
          style={{
            display: "flex",
            gap: "8px",
            padding: "12px 16px",
            borderTop: "1px solid var(--border)",
            background: "rgba(9, 28, 21, 0.78)",
          }}
        >
          <input
            placeholder={`Message ${activeThread.otherName} anonymously...`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ flex: 1, marginBottom: 0, borderRadius: "999px", padding: "10px 16px" }}
          />
          <button
            type="submit"
            className="btn btn-gold"
            disabled={sending || !text.trim()}
            style={{ borderRadius: "999px", padding: "10px 20px" }}
          >
            {sending ? "..." : "Send ➤"}
          </button>
        </form>
      </section>
    </div>
  );
}
