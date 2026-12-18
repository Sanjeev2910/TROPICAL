export default function Loader({ text = "Loading..." }) {
  return (
    <div style={{ textAlign: "center", padding: "24px", color: "#fde68a" }}>
      <div style={{ fontSize: "1.8rem", marginBottom: "8px" }}>❄️</div>
      <div>{text}</div>
    </div>
  );
}