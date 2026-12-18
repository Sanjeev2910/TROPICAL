// Backtracking algorithm — same logic as AWS Lambda (run_draw.py)
export function solvePairing(members) {
  const ids = members.map((m) => m.name);
  if (ids.length < 3) return null;

  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
  const givers = shuffle(ids);
  const used = new Set();
  const result = {};

  function backtrack(idx) {
    if (idx === givers.length) return true;
    const giver = givers[idx];
    const obj = members.find((m) => m.name === giver);
    const blocked = new Set([giver, ...(obj?.exclude ? [obj.exclude] : [])]);
    const candidates = shuffle(ids.filter((id) => !used.has(id) && !blocked.has(id)));

    for (const receiver of candidates) {
      result[giver] = receiver;
      used.add(receiver);
      if (backtrack(idx + 1)) return true;
      used.delete(receiver);
      delete result[giver];
    }
    return false;
  }

  return backtrack(0) ? result : null;
}

// Budget-friendly INR gift recommender (ready to swap with AWS Strands Agents API)
export function getGiftIdeas(interests, budget, wishlistNote = "") {
  const limit = Math.max(100, Number(budget) || 500);
  const text = [...(interests || []), wishlistNote].join(" ").toLowerCase();
  const ideas = [];

  if (text.includes("tech") || text.includes("code") || text.includes("gaming")) {
    ideas.push({
      title: "Magnetic Cable Organizer + Laptop Stickers",
      tag: "Tech Pick",
      price: Math.min(limit, 349),
    });
  }
  if (text.includes("coffee") || text.includes("chai") || text.includes("tea")) {
    ideas.push({
      title: "Insulated Steel Coffee / Chai Mug (350ml)",
      tag: "Warm Winter",
      price: Math.min(limit, 399),
    });
  }
  if (text.includes("book") || text.includes("art") || text.includes("study")) {
    ideas.push({
      title: "Hardcover Journal + Clip-on Reading Light",
      tag: "Creative",
      price: Math.min(limit, 480),
    });
  }
  if (text.includes("music") || text.includes("travel")) {
    ideas.push({
      title: "Cozy Travel Neck Pillow / Knit Beanie",
      tag: "Travel & Cozy",
      price: Math.min(limit, 450),
    });
  }

  const defaults = [
    { title: "Hot Cocoa Mix + Ceramic Mug Gift Box", tag: "Festive Favorite", price: Math.min(limit, 420) },
    { title: "Handcrafted Chai Kulhads (Set of 2)", tag: "Winter Classic", price: Math.min(limit, 350) },
    { title: "Scented Vanilla Candle + Greeting Card", tag: "Cozy Vibe", price: Math.min(limit, 299) },
  ];

  for (const d of defaults) {
    if (ideas.length >= 3) break;
    if (!ideas.some((i) => i.title === d.title)) ideas.push(d);
  }
  return ideas.slice(0, 3);
}

export function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}