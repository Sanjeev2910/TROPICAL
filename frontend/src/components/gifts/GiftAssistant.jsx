import GiftCard from "./GiftCard";

export default function GiftAssistant({ ideas = [], budget = 500 }) {
  return (
    <div>
      <h3 style={{ fontSize: "0.98rem", marginBottom: "10px", color: "#fde68a" }}>
        ✨ AI Gift Ideas Under ₹{budget}
      </h3>
      {ideas.map((item) => (
        <GiftCard key={item.title} item={item} />
      ))}
    </div>
  );
}