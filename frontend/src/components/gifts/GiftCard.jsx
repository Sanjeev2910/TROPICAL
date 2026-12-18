export default function GiftCard({ item }) {
  return (
    <div className="idea-card">
      <div>
        <div className="idea-title">{item.title}</div>
        <a
          className="idea-link"
          href={`https://www.amazon.in/s?k=${encodeURIComponent(item.title)}`}
          target="_blank"
          rel="noreferrer"
        >
          View on Amazon.in ↗
        </a>
      </div>
      <span className="price-pill">~₹{item.price}</span>
    </div>
  );
}