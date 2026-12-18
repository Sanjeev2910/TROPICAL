import GiftReveal from "../components/gifts/GiftReveal";
import GiftTracker from "../components/gifts/GiftTracker";

export default function MySecretSanta({ revealed, matchName, bought, onReveal, onToggleBought }) {
  return (
    <div className="panel" style={{ maxWidth: "540px", margin: "20px auto" }}>
      <h2>🎁 My Secret Santa Match</h2>
      <GiftReveal revealed={revealed} matchName={matchName} onReveal={onReveal} />
      {revealed && <GiftTracker bought={bought} onToggle={onToggleBought} />}
    </div>
  );
}