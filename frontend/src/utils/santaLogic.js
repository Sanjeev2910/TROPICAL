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

// Late dropout repair — mirrors backend draw/handle_dropout.py.
// Repairs only the broken link without revealing assignments to anyone.
export function repairPairingAfterDropout(currentPairing, droppedName, members) {
  if (!currentPairing || !(droppedName in currentPairing)) return null;

  const remaining = Object.keys(currentPairing).filter((id) => id !== droppedName);
  if (remaining.length < 3) return null;

  const isAllowed = (giver, receiver) => {
    if (!giver || !receiver || giver === receiver) return false;
    const obj = members.find((m) => m.name === giver);
    const blocked = new Set([giver, ...(obj?.exclude ? [obj.exclude] : [])]);
    return !blocked.has(receiver);
  };

  const santaOfDropped = Object.entries(currentPairing).find(
    ([g, r]) => r === droppedName && g !== droppedName
  )?.[0];
  const receiverOfDropped = currentPairing[droppedName];

  const base = {};
  for (const id of remaining) base[id] = currentPairing[id];

  // Strategy 1: Direct patch (A -> D -> B becomes A -> B) — only 1 change
  if (santaOfDropped && receiverOfDropped && isAllowed(santaOfDropped, receiverOfDropped)) {
    const patched = { ...base, [santaOfDropped]: receiverOfDropped };
    return {
      pairing: patched,
      strategy: "DIRECT_PATCH",
      reassignedCount: 1,
      unchangedCount: remaining.length - 1,
    };
  }

  // Strategy 2: Single minimal swap with one other pair — only 2 changes
  if (santaOfDropped && receiverOfDropped) {
    for (const otherGiver of remaining) {
      if (otherGiver === santaOfDropped) continue;
      const otherReceiver = base[otherGiver];
      if (!otherReceiver || otherReceiver === receiverOfDropped) continue;
      if (isAllowed(santaOfDropped, otherReceiver) && isAllowed(otherGiver, receiverOfDropped)) {
        const swapped = {
          ...base,
          [santaOfDropped]: otherReceiver,
          [otherGiver]: receiverOfDropped,
        };
        return {
          pairing: swapped,
          strategy: "MINIMAL_SWAP",
          reassignedCount: 2,
          unchangedCount: remaining.length - 2,
        };
      }
    }
  }

  // Strategy 3: Safe re-draw over remaining members as fallback
  const remainingMembers = members.filter((m) => m.name !== droppedName);
  const redrawn = solvePairing(remainingMembers);
  if (!redrawn) return null;
  const changed = remaining.filter((id) => base[id] !== redrawn[id]).length;
  return {
    pairing: redrawn,
    strategy: "SAFE_REDRAW",
    reassignedCount: changed,
    unchangedCount: remaining.length - changed,
  };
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