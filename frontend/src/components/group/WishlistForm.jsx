import { useState } from "react";

export default function WishlistForm({ initialNote = "", onSave }) {
  const [note, setNote] = useState(initialNote);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave?.(note);
      }}
    >
      <label>Wishlist Note</label>
      <input
        placeholder="e.g., Cozy socks, filter coffee, tech accessories"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button type="submit" className="btn btn-gold btn-full">Save Wishlist</button>
    </form>
  );
}