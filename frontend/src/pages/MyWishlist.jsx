import WishlistForm from "../components/group/WishlistForm";

export default function MyWishlist({ onSave }) {
  return (
    <div className="panel" style={{ maxWidth: "520px", margin: "20px auto" }}>
      <h2>📝 My Wishlist</h2>
      <p className="panel-sub">Help your Secret Santa pick a gift you'll love.</p>
      <WishlistForm onSave={onSave} />
    </div>
  );
}