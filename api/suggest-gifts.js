import { getAuthUser } from "./_lib/auth.js";
import { handleCors, readBody, send } from "./_lib/http.js";
import { getJson, setJson } from "./_lib/store.js";

const SYSTEM_PROMPT = `You are an expert Indian Secret Santa & Gift Advisor AI.
Analyze the receiver's interests, optional age range, hobbies, dislikes, wishlist, relationship, occasion, and budget in INR.
Exclude anything matching dislikes. Keep all prices strictly <= budget_inr.
Return ONLY valid JSON with this exact schema:
{
  "ranked_recommendations": [
    {"rank": 1, "title": "Specific trending product", "price": 650, "why": "Short reason", "score": 96, "query": "amazon search query"}
  ],
  "best_overall": {"title": "...", "price": 650, "why": "..."},
  "best_budget": {"title": "...", "price": 350, "why": "..."},
  "most_personalized": {"title": "...", "price": 750, "why": "..."},
  "gift_combination": {"title": "...", "total_price": 800, "items": ["item 1", "item 2"], "why": "..."},
  "gift_message": "Short warm festive card note"
}`;

const CATALOG = [
  { title: "Minimalist Metal Desk Organizer", price: 350, tags: ["tech", "coding", "study", "desk", "books"], relations: ["friend", "brother", "boyfriend", "dad", "relative"], why: "Coding aur study setup ke liye useful" },
  { title: "Magnetic Cable Organizer + Braided USB-C Cable", price: 399, tags: ["tech", "coding", "gaming"], relations: ["friend", "brother", "boyfriend"], why: "Keeps tech desk wires super neat" },
  { title: "Wireless Mouse (Silent Click, Ergonomic)", price: 749, tags: ["tech", "coding", "gaming"], relations: ["friend", "brother", "boyfriend", "dad"], why: "Tech enthusiasts ke liye practical upgrade" },
  { title: "Foldable Aluminum Phone & Tablet Stand", price: 399, tags: ["tech", "study", "travel"], relations: ["friend", "dad", "brother", "boyfriend", "relative"], why: "Handy for video calls, lectures & desk setup" },
  { title: "RGB LED Strip Lights for Desk / Room", price: 499, tags: ["tech", "gaming", "creative"], relations: ["brother", "boyfriend", "friend", "sister"], why: "Trending ambient glow for gaming/study desks" },
  { title: "Spotify Custom Song Acrylic Plaque (Scannable Code)", price: 399, tags: ["music", "song", "songs", "aesthetic", "personalized"], relations: ["girlfriend", "boyfriend", "friend", "sister"], why: "Trending personalized song plaque — scan to play!" },
  { title: "Hard-Shell Earbuds & Cable Organizer Pouch", price: 299, tags: ["music", "song", "tech", "travel"], relations: ["friend", "brother", "boyfriend", "girlfriend", "sister"], why: "Keeps earphones and cables safe and tangle-free" },
  { title: "Aesthetic Vinyl / Retro Music Wall Poster Set", price: 349, tags: ["music", "song", "creative", "decor"], relations: ["friend", "brother", "sister", "girlfriend", "boyfriend"], why: "Cool room decor vibe for true music lovers" },
  { title: "Pocket Mini Bluetooth Speaker (Retro Wireless)", price: 499, tags: ["music", "song", "tech"], relations: ["friend", "girlfriend", "boyfriend", "brother", "sister"], why: "Compact wireless speaker for songs under ₹500" },
  { title: "Wired Bass In-Ear Earphones (with Mic)", price: 449, tags: ["music", "song", "tech"], relations: ["friend", "brother", "boyfriend", "girlfriend", "sister"], why: "Crisp everyday sound for playlists & calls" },
  { title: "Wireless Bluetooth Earbuds / Neckband", price: 899, tags: ["music", "song", "tech", "fitness"], relations: ["friend", "brother", "boyfriend", "girlfriend", "sister"], why: "Great wireless upgrade for non-stop music lovers" },
  { title: "Mini 8-Key Kalimba Thumb Piano", price: 799, tags: ["music", "creative"], relations: ["girlfriend", "friend", "sister", "boyfriend"], why: "Unique soothing mini instrument anyone can play" },
  { title: "Bestselling Paperback Book Bundle (2 Books)", price: 650, tags: ["books", "reading"], relations: ["friend", "sister", "girlfriend", "mom", "dad"], why: "Reading interest ke liye curated duo" },
  { title: "Rechargeable Clip-On Warm Book Light", price: 399, tags: ["books", "reading"], relations: ["friend", "sister", "dad", "mom"], why: "Perfect for cozy late-night reading" },
  { title: "Hardcover Dotted Journal + Pastel Brush Pens", price: 349, tags: ["books", "creative", "art"], relations: ["sister", "girlfriend", "friend"], why: "Great for journaling, sketching & notes" },
  { title: "Watercolor Paint & Fine Brush Starter Kit", price: 499, tags: ["creative", "art"], relations: ["sister", "girlfriend", "friend", "relative"], why: "Complete starter kit for creative artists" },
  { title: "Loop Resistance Bands Set (5 Levels)", price: 349, tags: ["fitness", "gym", "workout"], relations: ["friend", "brother", "sister", "girlfriend", "boyfriend"], why: "Portable gym & hostel workout essential" },
  { title: "Leakproof Steel Gym Shaker / Sipper (700ml)", price: 449, tags: ["fitness", "gym", "workout"], relations: ["friend", "brother", "boyfriend", "sister", "girlfriend"], why: "Sleek daily workout hydration bottle" },
  { title: "Speed Jump Rope + Microfiber Gym Towel", price: 499, tags: ["fitness", "gym", "cardio"], relations: ["friend", "brother", "boyfriend"], why: "Smart cardio combo for fitness lovers" },
  { title: "Anti-Slip Yoga & Workout Mat (6mm)", price: 799, tags: ["fitness", "yoga"], relations: ["girlfriend", "mom", "sister", "friend", "dad"], why: "Cushioned mat for stretching & home workouts" },
  { title: "Minimalist Heart / Initial Pendant Necklace", price: 499, tags: ["jewelry", "aesthetic"], relations: ["girlfriend", "sister"], why: "Trending dainty jewelry that feels personal" },
  { title: "Scented Soy Candle + Fairy Lights Gift Hamper", price: 649, tags: ["creative", "skincare", "candles"], relations: ["girlfriend", "sister", "mom", "friend", "relative"], why: "Cozy aesthetic room vibe hamper" },
  { title: "Lip Gloss, Hand Cream & Satin Scrunchie Box", price: 549, tags: ["skincare", "jewelry"], relations: ["girlfriend", "sister", "friend"], why: "Cute ready-to-gift self-care combo" },
  { title: "Pastel Hair Claw Clips & Scrunchie Gift Box", price: 349, tags: ["jewelry", "skincare"], relations: ["sister", "girlfriend", "friend"], why: "Viral everyday pastel accessory box" },
  { title: "Minimalist Leather Wallet & Keychain Gift Box", price: 599, tags: ["travel", "classic"], relations: ["boyfriend", "dad", "brother"], why: "Classic daily essential in a gift box" },
  { title: "Insulated Thermal Steel Coffee / Chai Mug", price: 399, tags: ["foodie", "coffee", "chai"], relations: ["friend", "mom", "dad", "boyfriend", "girlfriend", "relative"], why: "Keeps coffee or chai warm through winter" },
  { title: "Handcrafted Ceramic Tea & Coffee Cup Set", price: 699, tags: ["foodie", "tea", "chai"], relations: ["mom", "relative"], why: "Classy upgrade for morning chai & hosting" },
  { title: "Aromatherapy Diffuser + Lavender Oil Set", price: 599, tags: ["skincare", "creative", "wellness"], relations: ["mom", "relative", "girlfriend"], why: "Relaxing home-spa wellness gift" },
  { title: "Artisan Coffee & Dark Chocolate Gift Box", price: 499, tags: ["foodie", "coffee", "chocolate"], relations: ["friend", "mom", "dad", "relative", "girlfriend"], why: "Crowd-pleasing gourmet festive box" },
  { title: "Assorted Dry Fruits & Chocolate Festive Box", price: 699, tags: ["foodie", "festive"], relations: ["relative", "mom", "dad"], why: "Safe premium favorite for every age group" },
  { title: "Trending Card Game (UNO Flip / Monopoly Deal)", price: 349, tags: ["games", "fun", "creative"], relations: ["friend", "brother", "sister", "relative"], why: "Guaranteed laughs on hangouts & trips" },
];

function extractJson(raw) {
  if (!raw) return null;
  const fenced = raw.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  let text = fenced ? fenced[1] : raw;
  if (!fenced) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    text = text.slice(start, end + 1);
  }
  try {
    const parsed = JSON.parse(text);
    return parsed?.ranked_recommendations?.length ? parsed : null;
  } catch {
    return null;
  }
}

function normList(v) {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === "string") return v.split(",").map((x) => x.trim()).filter(Boolean);
  return [];
}

function rankFallback(profile) {
  const budget = profile.budget_inr;
  const rel = (profile.relationship || "").toLowerCase();
  const isMaleHint = /\b(him|his|he|boy|men|man|male|boyfriend|bf|brother|bro|dad|father|papa)\b/i.test(profile.prompt);
  const isFemaleHint = /\b(her|she|girl|women|woman|female|girlfriend|gf|sister|sis|mom|mother)\b/i.test(profile.prompt);
  const feminineOnly = /\b(scrunchie|hair claw|lip gloss|pendant|necklace|earring|dupatta|stole)\b/i;

  const dislikes = [
    ...normList(profile.dislikes),
    ...normList(profile.wishlist?.dislikes),
    ...normList(profile.wishlist?.alreadyOwned),
  ]
    .map((x) => x.toLowerCase())
    .filter((x) => x.length > 2);

  const signal = [
    profile.prompt,
    rel,
    profile.interests.join(" "),
    profile.hobbies.join(" "),
    profile.wishlist?.likes || "",
  ]
    .join(" ")
    .toLowerCase();

  let scored = CATALOG.map((item) => {
    const hay = `${item.title} ${item.why} ${item.tags.join(" ")}`.toLowerCase();
    if (dislikes.some((w) => hay.includes(w))) return null;
    if (item.price > budget) return null;
    if (isMaleHint && !isFemaleHint && feminineOnly.test(item.title)) return null;

    let score = 50;
    const matched = [];
    for (const tag of item.tags) {
      if (new RegExp(`\\b${tag}\\b`, "i").test(signal)) {
        score += 24;
        matched.push(tag);
      }
    }
    if (rel && item.relations.includes(rel)) score += 10;
    return {
      ...item,
      score: Math.min(99, score),
      why: matched.length ? `Matches ${matched.slice(0, 2).join(", ")} — ${item.why}` : item.why,
    };
  }).filter(Boolean);

  if (!scored.length) {
    scored = [...CATALOG]
      .sort((a, b) => a.price - b.price)
      .slice(0, 3)
      .map((it) => ({ ...it, price: Math.min(budget, it.price), score: 72 }));
  }

  scored.sort((a, b) => b.score - a.score || b.price - a.price);
  const top = scored.slice(0, 4);
  const ranked = top.map((it, idx) => ({
    rank: idx + 1,
    title: it.title,
    price: it.price,
    why: it.why,
    score: it.score,
    query: it.title,
  }));

  const bestOverall = ranked[0];
  const bestBudget = [...ranked].sort((a, b) => a.price - b.price)[0];
  const mostPersonalized = [...ranked].sort((a, b) => b.score - a.score || a.price - b.price)[0];

  let combo = null;
  for (let i = 0; i < top.length && !combo; i++) {
    for (let j = i + 1; j < top.length; j++) {
      if (top[i].price + top[j].price <= budget) {
        combo = {
          title: `${top[i].title} + ${top[j].title}`,
          total_price: top[i].price + top[j].price,
          items: [top[i].title, top[j].title],
          why: `Pairs two top-ranked picks strictly inside ₹${budget}.`,
        };
        break;
      }
    }
  }
  if (!combo) {
    combo = {
      title: `${bestOverall.title} + Handwritten Festive Card`,
      total_price: bestOverall.price,
      items: [bestOverall.title, "Festive Wrap & Card"],
      why: `Stays strictly inside ₹${budget} with a personal touch.`,
    };
  }

  const label = profile.receiver_name || (rel ? rel[0].toUpperCase() + rel.slice(1) : "you");
  const hint = profile.interests[0] || profile.hobbies[0] || "thoughtful surprises";
  return {
    ranked_recommendations: ranked,
    best_overall: { title: bestOverall.title, price: bestOverall.price, why: bestOverall.why },
    best_budget: { title: bestBudget.title, price: bestBudget.price, why: bestBudget.why },
    most_personalized: { title: mostPersonalized.title, price: mostPersonalized.price, why: mostPersonalized.why },
    gift_combination: combo,
    gift_message: `Happy ${profile.occasion}, ${label}! Picked something special inspired by your love for ${hint} — hope it brings a big smile and cozy vibes! 🎄✨`,
  };
}

async function callGemini(promptText) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        generationConfig: { temperature: 0.65, responseMimeType: "application/json" },
      }),
    }
  );
  if (!res.ok) return null;
  const json = await res.json();
  return json.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function callOpenAI(promptText) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.65,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: promptText },
      ],
    }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.choices?.[0]?.message?.content || null;
}

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

  const budgetInr = Number.parseInt(data.budget_inr ?? 500, 10);
  if (!Number.isFinite(budgetInr) || budgetInr < 100) {
    return send(res, 400, { error: "budget_inr must be an integer >= 100" });
  }

  // Optionally load caller's own assigned match preferences (strictly privacy-safe)
  const user = getAuthUser(req);
  const groupId = String(data.group_id || "").trim();
  let dbPrefs = null;
  if (user && groupId) {
    const matches = await getJson(`matches:${groupId}`);
    const myMatch = matches?.[user.sub];
    if (myMatch) {
      const members = (await getJson(`members:${groupId}`)) || {};
      const receiver = members[myMatch.receiver_id] || {};
      dbPrefs = {
        receiver_name: myMatch.receiver_name,
        interests: receiver.interests || [],
        wishlist: receiver.wishlist || {},
      };
    }
  }

  const profile = {
    receiver_name: String(data.receiver_name || dbPrefs?.receiver_name || "your recipient").trim(),
    relationship: String(data.relationship || "").trim(),
    occasion: String(data.occasion || "Secret Santa").trim(),
    age_range: String(data.age_range || "").trim(),
    interests: normList(data.interests).length ? normList(data.interests) : normList(dbPrefs?.interests),
    hobbies: normList(data.hobbies),
    dislikes: normList(data.dislikes),
    wishlist: data.wishlist || dbPrefs?.wishlist || {},
    budget_inr: budgetInr,
    prompt: String(data.prompt || "").trim(),
    history: Array.isArray(data.history) ? data.history.slice(-4) : [],
  };

  const promptText = [
    `User request: ${profile.prompt || "Suggest ranked gifts."}`,
    `Receiver: ${profile.receiver_name} | Relationship: ${profile.relationship || "unspecified"}`,
    `Occasion: ${profile.occasion} | Age range: ${profile.age_range || "not provided"}`,
    `Interests: ${profile.interests.join(", ") || "none"}`,
    `Hobbies: ${profile.hobbies.join(", ") || "none"}`,
    `Dislikes: ${profile.dislikes.join(", ") || "none"}`,
    `Strict Budget: INR ${budgetInr}`,
    `Context: ${profile.history.join(" | ")}`,
  ].join("\n");

  let result = null;
  let engine = "smart-ranked-fallback";

  // 1. Live Gemini LLM (if GEMINI_API_KEY set in Vercel)
  if (!result && process.env.GEMINI_API_KEY) {
    try {
      const parsed = extractJson(await callGemini(promptText));
      if (parsed) {
        result = parsed;
        engine = "gemini-ai";
      }
    } catch {
      // Fall through cleanly
    }
  }

  // 2. Live OpenAI LLM (if OPENAI_API_KEY set in Vercel)
  if (!result && process.env.OPENAI_API_KEY) {
    try {
      const parsed = extractJson(await callOpenAI(promptText));
      if (parsed) {
        result = parsed;
        engine = "openai-ai";
      }
    } catch {
      // Fall through cleanly
    }
  }

  // 3. Smart ranked fallback (zero API key required)
  if (!result) {
    result = rankFallback(profile);
    engine = "smart-ranked-fallback";
  }

  if (user && groupId) {
    await setJson(`ai_rec:${groupId}:${user.sub}`, {
      engine,
      best_overall: result.best_overall?.title || "",
      updated_at: new Date().toISOString(),
    });
  }

  return send(res, 200, {
    engine,
    preferences_loaded_from_db: Boolean(dbPrefs),
    budget_inr: budgetInr,
    ...result,
  });
}
