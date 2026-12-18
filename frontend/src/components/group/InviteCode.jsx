export default function InviteCode({ code, onCopy }) {
  return (
    <button className="gold-pill" onClick={() => onCopy?.(code)} title="Click to copy">
      Invite Code: {code} 📋
    </button>
  );
}