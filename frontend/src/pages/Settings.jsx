import { useState } from "react";
import { isSoundMuted, playUiTone, toggleSoundMute } from "../utils/uiSound";

const s = {
  page: { display: "flex", flexDirection: "column", gap: "18px", color: "#ecf7f1", maxWidth: "760px" },
  card: { padding: "20px 22px", borderRadius: "20px", background: "linear-gradient(160deg, rgba(16,48,36,0.82), rgba(8,26,19,0.88))", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 14px 36px rgba(0,0,0,0.26)" },
  eyebrow: { display: "inline-block", fontSize: "12px", fontWeight: 600, color: "#f6c95e", background: "rgba(246,201,94,0.12)", border: "1px solid rgba(246,201,94,0.28)", padding: "5px 12px", borderRadius: "999px", marginBottom: "8px" },
  label: { display: "block", fontSize: "12.5px", color: "#9ec4b2", marginBottom: "6px", fontWeight: 600 },
  input: { width: "100%", padding: "11px 14px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(6,19,14,0.9)", color: "#ecf7f1", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "14px", background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.07)" },
  btnGold: { padding: "11px 20px", borderRadius: "999px", border: "none", background: "linear-gradient(135deg, #f6c95e, #d4a135)", color: "#092118", fontWeight: 700, fontSize: "13.5px", cursor: "pointer" },
  toggle: (on) => ({ width: "46px", height: "26px", borderRadius: "999px", border: "none", background: on ? "linear-gradient(135deg, #f6c95e, #d4a135)" : "rgba(255,255,255,0.16)", position: "relative", cursor: "pointer", flexShrink: 0, transition: "background 0.22s ease" }),
  knob: (on) => ({ position: "absolute", top: "3px", left: on ? "23px" : "3px", width: "20px", height: "20px", borderRadius: "50%", background: on ? "#092118" : "#dcefe6", transition: "left 0.22s cubic-bezier(0.22,1,0.36,1)" }),
};

export default function Settings({ user, onSaveUser, onNotify }) {
  const [name, setName] = useState(user?.name || "Himanshu");
  const [email, setEmail] = useState(user?.email || "host@college.edu");
  const [language, setLanguage] = useState("English");
  const [reminders, setReminders] = useState(true);
  const [anonChat, setAnonChat] = useState(true);
  const [muted, setMuted] = useState(isSoundMuted());

  const handleSave = (e) => {
    e.preventDefault();
    playUiTone("icon");
    if (onSaveUser && name.trim() && email.trim()) {
      onSaveUser({ name: name.trim(), email: email.trim() });
    }
    if (onNotify) onNotify(`Settings saved! Language: ${language}`);
  };

  const handleSoundToggle = () => {
    const next = toggleSoundMute();
    setMuted(next);
    if (onNotify) onNotify(next ? "UI sound muted" : "UI sound enabled");
  };

  return (
    <form onSubmit={handleSave} style={s.page}>
      <div style={s.card}>
        <span style={s.eyebrow}>⚙️ Settings</span>
        <h1 style={{ margin: "0 0 4px", fontSize: "26px" }}>Workspace Settings</h1>
        <p style={{ margin: 0, fontSize: "13px", color: "#9ec4b2" }}>
          Manage your account, privacy, sound and display language.
        </p>
      </div>

      <div style={{ ...s.card, display: "grid", gap: "14px" }}>
        <h3 style={{ margin: 0, fontSize: "16px", color: "#f6c95e" }}>Account</h3>
        <div>
          <label style={s.label}>Display Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} style={s.input} />
        </div>
        <div>
          <label style={s.label}>Email Address</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={s.input} />
        </div>
        <div>
          <label style={s.label}>Language</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} style={s.input}>
            <option value="English">English</option>
          </select>
        </div>
      </div>

      <div style={{ ...s.card, display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ margin: 0, fontSize: "16px", color: "#f6c95e" }}>Privacy & Sound</h3>

        <div style={s.row}>
          <div>
            <div style={{ fontSize: "13.5px", fontWeight: 600 }}>UI Click Tone</div>
            <div style={{ fontSize: "12px", color: "#93bba8" }}>Play soft chime when switching tabs or icons</div>
          </div>
          <button type="button" style={s.toggle(!muted)} onClick={handleSoundToggle} aria-label="Toggle UI Sound">
            <span style={s.knob(!muted)} />
          </button>
        </div>

        <div style={s.row}>
          <div>
            <div style={{ fontSize: "13.5px", fontWeight: 600 }}>Anonymous Chat Enabled</div>
            <div style={{ fontSize: "12px", color: "#93bba8" }}>Keep your identity hidden from your receiver</div>
          </div>
          <button type="button" style={s.toggle(anonChat)} onClick={() => { playUiTone("tab"); setAnonChat((v) => !v); }} aria-label="Toggle Anonymous Chat">
            <span style={s.knob(anonChat)} />
          </button>
        </div>

        <div style={s.row}>
          <div>
            <div style={{ fontSize: "13.5px", fontWeight: 600 }}>Event Reminders</div>
            <div style={{ fontSize: "12px", color: "#93bba8" }}>Get notified before wishlist & exchange deadlines</div>
          </div>
          <button type="button" style={s.toggle(reminders)} onClick={() => { playUiTone("tab"); setReminders((v) => !v); }} aria-label="Toggle Reminders">
            <span style={s.knob(reminders)} />
          </button>
        </div>
      </div>

      <div>
        <button type="submit" style={s.btnGold}>Save Settings</button>
      </div>
    </form>
  );
}
