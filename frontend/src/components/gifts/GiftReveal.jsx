export default function GiftReveal({ revealed, matchName, onReveal }) {
  if (!revealed) {
    return (
      <div className="mystery-box">
        <div className="gift-bounce">🎁</div>
        <h3 style={{ marginBottom: "14px" }}>Your Match is Ready!</h3>
        <button className="btn btn-gold" onClick={onReveal}>
          Tap to Reveal My Match ✨
        </button>
      </div>
    );
  }
  return (
    <div className="reveal-banner">
      <div className="reveal-kicker">✨ MATCH REVEALED</div>
      <div className="reveal-headline">You are gifting to: {matchName} 🎁</div>
    </div>
  );
}