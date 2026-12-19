import { useState } from "react";

const COLOR_OPTIONS = ["Black", "White", "Emerald", "Gold", "Blue", "Red", "Beige", "Olive"];

export default function WishlistForm({ initialData = {}, onSave }) {
  const [products, setProducts] = useState(
    initialData.products || [
      {
        id: "p1",
        title: "Wireless Bluetooth Headphones",
        url: "https://www.amazon.in/s?k=wireless+headphones",
        price: 499,
        priority: "MUST_HAVE", // MUST_HAVE | SURPRISE
      },
      {
        id: "p2",
        title: "Thermal Steel Coffee Mug",
        url: "https://www.amazon.in/s?k=thermal+coffee+mug",
        price: 399,
        priority: "SURPRISE",
      },
    ]
  );

  const [prodTitle, setProdTitle] = useState("");
  const [prodUrl, setProdUrl] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodPriority, setProdPriority] = useState("MUST_HAVE");

  const [likes, setLikes] = useState(initialData.likes || "Coffee, minimal desk gear, cozy hoodies");
  const [dislikes, setDislikes] = useState(initialData.dislikes || "Strong perfume, neon colours");
  const [hobbies, setHobbies] = useState(initialData.hobbies || "Coding, gaming, reading");
  const [colors, setColors] = useState(initialData.colors || ["Black", "Emerald"]);
  const [alreadyOwned, setAlreadyOwned] = useState(
    initialData.alreadyOwned || "Keychain, basic plastic mug, phone stand"
  );
  const [shippingCity, setShippingCity] = useState(initialData.shippingCity || "");
  const [shippingNote, setShippingNote] = useState(initialData.shippingNote || "");

  const toggleColor = (c) => {
    setColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!prodTitle.trim()) return;
    setProducts([
      ...products,
      {
        id: `p-${Date.now()}`,
        title: prodTitle.trim(),
        url: prodUrl.trim() || `https://www.amazon.in/s?k=${encodeURIComponent(prodTitle.trim())}`,
        price: Number(prodPrice) || 0,
        priority: prodPriority,
      },
    ]);
    setProdTitle("");
    setProdUrl("");
    setProdPrice("");
    setProdPriority("MUST_HAVE");
  };

  const togglePriority = (id) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, priority: p.priority === "MUST_HAVE" ? "SURPRISE" : "MUST_HAVE" }
          : p
      )
    );
  };

  const removeProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveAll = () => {
    onSave?.({
      products,
      likes,
      dislikes,
      hobbies,
      colors,
      alreadyOwned,
      shippingCity: shippingCity.trim(),
      shippingNote: shippingNote.trim(),
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Visual 2-Column Wishlist Grid (inspired by your mockup) */}
      <div className="emerald-card">
        <h2 className="gold-title">🎁 Favourite Products ({products.length})</h2>
        <p className="panel-sub">Add products with links and mark each as Must-Have or Surprise.</p>

        <div className="wish-grid">
          {products.map((item) => (
            <div className="wish-card" key={item.id}>
              <div className="wish-card-top">
                <button
                  type="button"
                  className={`wish-badge ${item.priority === "MUST_HAVE" ? "must" : "surprise"}`}
                  onClick={() => togglePriority(item.id)}
                  title="Click to switch Must-Have / Surprise"
                >
                  {item.priority === "MUST_HAVE" ? "🔥 Must-Have" : "🎲 Surprise"}
                </button>
                <button className="remove-link" onClick={() => removeProduct(item.id)}>✕</button>
              </div>
              <div className="wish-title">{item.title}</div>
              {item.price > 0 && <div className="price-pill" style={{ width: "fit-content" }}>~₹{item.price}</div>}
              <a className="idea-link" href={item.url} target="_blank" rel="noreferrer">
                Open Product Link ↗
              </a>
            </div>
          ))}
        </div>

        <form onSubmit={addProduct} style={{ marginTop: "16px" }}>
          <label>Product Name</label>
          <input
            placeholder="e.g., Wireless Mouse"
            value={prodTitle}
            onChange={(e) => setProdTitle(e.target.value)}
            required
          />
          <label>Product URL (Optional)</label>
          <input
            placeholder="https://www.amazon.in/..."
            value={prodUrl}
            onChange={(e) => setProdUrl(e.target.value)}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label>Approx Price (₹)</label>
              <input
                type="number"
                min="0"
                placeholder="450"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
              />
            </div>
            <div>
              <label>Gift Type</label>
              <select value={prodPriority} onChange={(e) => setProdPriority(e.target.value)}>
                <option value="MUST_HAVE">🔥 Must-Have</option>
                <option value="SURPRISE">🎲 Surprise Me</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-ghost btn-full">+ Add Product to Wishlist</button>
        </form>
      </div>

      {/* Preferences Profile */}
      <div className="emerald-card">
        <h2 className="gold-title">🎨 Taste, Hobbies &amp; Already Owned</h2>
        <p className="panel-sub">Help your Secret Santa avoid duplicates and pick the right vibe.</p>

        <label>Likes</label>
        <input value={likes} onChange={(e) => setLikes(e.target.value)} placeholder="Things you love..." />

        <label>Dislikes (Avoid)</label>
        <input value={dislikes} onChange={(e) => setDislikes(e.target.value)} placeholder="Things to avoid..." />

        <label>Hobbies</label>
        <input value={hobbies} onChange={(e) => setHobbies(e.target.value)} placeholder="e.g., Photography, Cricket, Coding" />

        <label>Favourite Colours</label>
        <div className="tag-row">
          {COLOR_OPTIONS.map((c) => (
            <button
              type="button"
              key={c}
              className={`tag-btn ${colors.includes(c) ? "selected" : ""}`}
              onClick={() => toggleColor(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <label>Already Own (Don&apos;t buy again!)</label>
        <input
          value={alreadyOwned}
          onChange={(e) => setAlreadyOwned(e.target.value)}
          placeholder="e.g., Steel bottle, black cap, mouse pad"
        />

        <label>Shipping City (Private — for friends in different cities)</label>
        <input
          value={shippingCity}
          onChange={(e) => setShippingCity(e.target.value)}
          placeholder="e.g., Jaipur, Rajasthan"
        />

        <label>Delivery / Address Note (Shown ONLY to your assigned Santa)</label>
        <input
          value={shippingNote}
          onChange={(e) => setShippingNote(e.target.value)}
          placeholder="e.g., Hostel Block B, Room 204 (or leave blank to coordinate in chat)"
        />

        <button type="button" className="btn btn-gold btn-full" onClick={handleSaveAll}>
          💾 Save Complete Wishlist
        </button>
      </div>
    </div>
  );
}