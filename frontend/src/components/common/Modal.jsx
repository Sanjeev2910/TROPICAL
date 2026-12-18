export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {title && <h2 style={{ marginBottom: "10px" }}>{title}</h2>}
        {children}
      </div>
    </div>
  );
}