export default function GiftTracker({ bought, onToggle }) {
  return (
    <button
      className={`btn btn-full ${bought ? "btn-ghost" : "btn-gold"}`}
      style={{ marginTop: "8px" }}
      onClick={onToggle}
    >
      {bought ? "✅ Marked as Bought!" : "Mark Gift as Bought"}
    </button>
  );
}