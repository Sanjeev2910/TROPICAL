import { useState } from "react";

export default function InviteCode({ code = "SNOW26", groupName = "Secret Santa Squad" }) {
  const [copied, setCopied] = useState("");
  const inviteUrl = `${window.location.origin}/?join=${code}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=133a2c&bgcolor=ffffff&data=${encodeURIComponent(inviteUrl)}`;

  const copyText = (text, label) => {
    navigator.clipboard?.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `Join ${groupName}`,
        text: `Join our Secret Santa group with code: ${code}`,
        url: inviteUrl,
      });
    } else {
      copyText(inviteUrl, "Link");
    }
  };

  return (
    <div className="qr-panel">
      <div className="qr-frame">
        <img src={qrUrl} alt={`QR code for ${code}`} width={170} height={170} />
      </div>
      <div className="invite-code-pill" onClick={() => copyText(code, "Code")}>
        Code: <strong>{code}</strong> {copied === "Code" ? "✅" : "📋"}
      </div>
      <p className="qr-hint">
        1. Friends can scan this QR to join instantly.
        <br />
        2. Or share the invite link directly below.
      </p>
      <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
        <button className="btn btn-gold btn-full" onClick={handleShare}>
          ↗ {copied === "Link" ? "Link Copied!" : "Share QR / Link"}
        </button>
      </div>
    </div>
  );
}