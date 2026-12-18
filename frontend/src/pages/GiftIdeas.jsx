import GiftAssistant from "../components/gifts/GiftAssistant";

export default function GiftIdeas({ ideas = [], budget = 500 }) {
  return (
    <div className="panel" style={{ maxWidth: "620px", margin: "20px auto" }}>
      <GiftAssistant ideas={ideas} budget={budget} />
    </div>
  );
}