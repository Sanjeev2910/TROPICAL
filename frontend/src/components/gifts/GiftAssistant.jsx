import { useEffect, useMemo, useRef, useState } from "react";
import { api, isApiConfigured } from "../../services/api";

const RELATIONSHIP_META = {
  girlfriend: { label: "Girlfriend", icon: "💝", regex: /\b(girlfriend|gf|partner|wife|fiancee|crush|babe)\b/i },
  boyfriend: { label: "Boyfriend", icon: "💙", regex: /\b(boyfriend|bf|husband|hubby|fiance)\b/i },
  mom: { label: "Mom", icon: "👩", regex: /\b(mom|mother|maa|mummy|mama|ammi|aai)\b/i },
  dad: { label: "Dad", icon: "👨", regex: /\b(dad|father|papa|baba|abba|appa)\b/i },
  sister: { label: "Sister", icon: "👧", regex: /\b(sister|sis|didi|behen|bhen)\b/i },
  brother: { label: "Brother", icon: "🧑", regex: /\b(brother|bro|bhai|bhaiya)\b/i },
  friend: { label: "Friend", icon: "🤝", regex: /\b(friend|bestie|bestfriend|bff|buddy|mate|dost|yaar|colleague|coworker|roommate|classmate)\b/i },
  relative: { label: "Relative", icon: "🏡", regex: /\b(relative|relatives|family|uncle|aunt|aunty|aunti|chacha|chachi|mami|bua|fufa|grandma|grandpa|dadi|dada|nani|nana|cousin|teacher|sir|maam|mam|boss|kid|kids|child|niece|nephew)\b/i },
};

const INTEREST_KEYWORDS = {
  coding: /\b(code|coding|coder|program|programming|developer|software|cs)\b/i,
  tech: /\b(tech|techie|gadget|gadgets|gaming|gamer|laptop|phone|earbud|earbuds|headphone|smart|usb|mouse)\b/i,
  books: /\b(book|books|bookworm|read|reading|reader|novel|novels|manga|journal|diary|stationery|write|writing)\b/i,
  fitness: /\b(fitness|fit|gym|workout|run|running|sport|sports|yoga|protein|health|cardio)\b/i,
  creative: /\b(creative|art|artist|paint|painting|sketch|draw|craft|diy|decor|candle|candles|photo|photography)\b/i,
  jewelry: /\b(jewelry|jewellery|necklace|pendant|earring|earrings|bracelet|ring|gold|silver|aesthetic|cute)\b/i,
  skincare: /\b(skincare|skin|makeup|beauty|lipstick|gloss|perfume|fragrance|selfcare|self-care|spa)\b/i,
  foodie: /\b(coffee|chai|tea|chocolate|chocolates|sweet|sweets|snack|food|foodie|cook|cooking|baking|kitchen)\b/i,
  music: /\b(music|musical|song|songs|hear\s+song|playlist|spotify|singer|guitar|ukulele|earbud|earbuds|earphone|earphones|headphone|headphones|speaker|audio|vinyl|concert|band)\b/i,
  travel: /\b(travel|trip|trips|hike|hiking|bag|bags|backpack|camping|roadtrip)\b/i,
};

const GIFT_CATALOG = [
  { title: "Minimalist Metal Desk Organizer", price: 350, tags: ["tech", "coding", "study", "desk", "books"], relations: ["friend", "brother", "boyfriend", "dad", "relative"], why: "Coding aur study setup ke liye useful" },
  { title: "Magnetic Cable Organizer + Braided USB-C Cable", price: 399, tags: ["tech", "coding", "gaming"], relations: ["friend", "brother", "boyfriend"], why: "Keeps tech desk wires super neat" },
  { title: "Wireless Mouse (Silent Click, Ergonomic)", price: 749, tags: ["tech", "coding", "gaming"], relations: ["friend", "brother", "boyfriend", "dad"], why: "Tech enthusiasts ke liye practical upgrade" },
  { title: "Foldable Aluminum Phone & Tablet Stand", price: 399, tags: ["tech", "study", "travel"], relations: ["friend", "dad", "brother", "boyfriend", "relative"], why: "Handy for video calls, lectures & desk setup" },
  { title: "RGB LED Strip Lights for Desk / Room", price: 499, tags: ["tech", "gaming", "creative"], relations: ["brother", "boyfriend", "friend", "sister"], why: "Trending ambient glow for gaming/study desks" },
  { title: "Bestselling Paperback Book Bundle (2 Books)", price: 650, tags: ["books"], relations: ["friend", "sister", "girlfriend", "mom", "dad"], why: "Reading interest ke liye curated duo" },
  { title: "Rechargeable Clip-On Warm Book Light", price: 399, tags: ["books"], relations: ["friend", "sister", "dad", "mom"], why: "Perfect for cozy late-night reading" },
  { title: "Hardcover Dotted Journal + Pastel Brush Pens", price: 349, tags: ["books", "creative"], relations: ["sister", "girlfriend", "friend"], why: "Great for journaling, sketching & notes" },
  { title: "Watercolor Paint & Fine Brush Starter Kit", price: 499, tags: ["creative"], relations: ["sister", "girlfriend", "friend", "relative"], why: "Complete starter kit for creative artists" },
  { title: "Loop Resistance Bands Set (5 Levels)", price: 349, tags: ["fitness"], relations: ["friend", "brother", "sister", "girlfriend", "boyfriend"], why: "Portable gym & hostel workout essential" },
  { title: "Spotify Custom Song Acrylic Plaque (Scannable Code)", price: 399, tags: ["music", "aesthetic", "personalized"], relations: ["girlfriend", "boyfriend", "friend", "sister"], why: "Trending personalized song plaque — scan to play their favorite track!" },
  { title: "Hard-Shell Earbuds & Cable Organizer Pouch", price: 299, tags: ["music", "tech", "travel"], relations: ["friend", "brother", "boyfriend", "girlfriend", "sister"], why: "Keeps earphones and cables safe and tangle-free" },
  { title: "Aesthetic Vinyl / Retro Music Wall Poster Set", price: 349, tags: ["music", "creative", "decor"], relations: ["friend", "brother", "sister", "girlfriend", "boyfriend"], why: "Cool room decor vibe for true music fans" },
  { title: "Pocket Mini Bluetooth Speaker (Retro Wireless)", price: 499, tags: ["music", "tech", "travel"], relations: ["friend", "girlfriend", "boyfriend", "brother", "sister"], why: "Compact wireless speaker for songs anywhere under ₹500" },
  { title: "Wired Bass In-Ear Earphones (with Mic)", price: 449, tags: ["music", "tech"], relations: ["friend", "brother", "boyfriend", "girlfriend", "sister"], why: "Crisp everyday sound for playlists, calls & travel" },
  { title: "Wireless Bluetooth Earbuds / Neckband", price: 899, tags: ["music", "tech", "fitness"], relations: ["friend", "brother", "boyfriend", "girlfriend", "sister"], why: "Great wireless upgrade for non-stop music lovers" },
  { title: "Mini 8-Key Kalimba Thumb Piano", price: 799, tags: ["music", "creative"], relations: ["girlfriend", "friend", "sister", "boyfriend"], why: "Unique soothing mini instrument anyone can play in minutes" },
  { title: "Compact Portable Mini Bluetooth Speaker (Pro Bass)", price: 749, tags: ["music", "tech"], relations: ["friend", "brother", "boyfriend"], why: "Punchy bass speaker for room sessions and hangouts" },
  { title: "Leakproof Steel Gym Shaker / Sipper (700ml)", price: 449, tags: ["fitness"], relations: ["friend", "brother", "boyfriend", "sister", "girlfriend"], why: "Sleek daily workout hydration bottle" },
  { title: "Speed Jump Rope + Microfiber Gym Towel", price: 499, tags: ["fitness"], relations: ["friend", "brother", "boyfriend"], why: "Smart cardio combo for fitness lovers" },
  { title: "Anti-Slip Yoga & Workout Mat (6mm)", price: 799, tags: ["fitness"], relations: ["girlfriend", "mom", "sister", "friend", "dad"], why: "Cushioned mat for stretching & home workouts" },
  { title: "Minimalist Heart / Initial Pendant Necklace", price: 499, tags: ["jewelry"], relations: ["girlfriend", "sister"], why: "Trending dainty jewelry that feels personal" },
  { title: "Scented Soy Candle + Fairy Lights Gift Hamper", price: 649, tags: ["creative", "skincare"], relations: ["girlfriend", "sister", "mom", "friend", "relative"], why: "Cozy aesthetic room vibe hamper" },
  { title: "Lip Gloss, Hand Cream & Satin Scrunchie Box", price: 549, tags: ["skincare", "jewelry"], relations: ["girlfriend", "sister", "friend"], why: "Cute ready-to-gift self-care combo" },
  { title: "Pastel Hair Claw Clips & Scrunchie Gift Box", price: 349, tags: ["jewelry", "skincare"], relations: ["sister", "girlfriend", "friend"], why: "Viral everyday pastel accessory box" },
  { title: "Minimalist Leather Wallet & Keychain Gift Box", price: 599, tags: ["travel"], relations: ["boyfriend", "dad", "brother"], why: "Classic daily essential in a gift box" },
  { title: "Insulated Thermal Steel Coffee / Chai Mug", price: 399, tags: ["foodie"], relations: ["friend", "mom", "dad", "boyfriend", "girlfriend", "relative"], why: "Keeps coffee or chai warm through winter" },
  { title: "Handcrafted Ceramic Chai Kulhads (Set of 2)", price: 320, tags: ["foodie"], relations: ["mom", "relative", "friend"], why: "Festive Indian artisan pick under budget" },
  { title: "Artisan Coffee & Dark Chocolate Gift Box", price: 499, tags: ["foodie"], relations: ["friend", "mom", "dad", "relative", "girlfriend"], why: "Crowd-pleasing gourmet festive box" },
  { title: "Handcrafted Ceramic Tea & Coffee Cup Set", price: 699, tags: ["foodie"], relations: ["mom", "relative"], why: "Classy upgrade for morning chai & hosting" },
  { title: "Aromatherapy Diffuser + Lavender Oil Set", price: 599, tags: ["skincare", "creative"], relations: ["mom", "relative", "girlfriend"], why: "Relaxing home-spa wellness gift" },
  { title: "Trending Card Game (UNO Flip / Monopoly Deal)", price: 349, tags: ["creative", "travel"], relations: ["friend", "brother", "sister", "relative"], why: "Guaranteed laughs on hangouts & trips" },
  { title: "Assorted Dry Fruits & Chocolate Festive Box", price: 699, tags: ["foodie"], relations: ["relative", "mom", "dad"], why: "Safe premium favorite for every age group" },
];

function extractBudget(text, fallbackBudget) {
  const patterns = [
    /(?:budget|price|limit|spend|under|below|within|upto|up\s+to|max)\s*(?:is|of|around|about|at|to|=|:|-)?\s*(?:₹|rs\.?|inr|rupees?)?\s*(\d{2,5})/i,
    /(?:₹|rs\.?|inr)\s*[:-]?\s*(\d{2,5})/i,
    /(\d{2,5})\s*(?:rs\.?|inr|rupees?|₹)/i,
  ];
  for (const re of patterns) {
    const match = text.match(re);
    if (match && Number(match[1]) >= 100) return Number(match[1]);
  }
  return fallbackBudget ? Math.max(100, Number(fallbackBudget)) : null;
}

function detectRelationship(text) {
  for (const [id, meta] of Object.entries(RELATIONSHIP_META)) {
    if (meta.regex.test(text)) return id;
  }
  return null;
}

function detectInterests(text) {
  return Object.entries(INTEREST_KEYWORDS)
    .filter(([, re]) => re.test(text))
    .map(([id]) => id);
}

function detectOccasion(text) {
  const t = text.toLowerCase();
  if (/birthday|bday|b'day/.test(t)) return "Birthday";
  if (/anniversary/.test(t)) return "Anniversary";
  if (/christmas|secret santa|xmas|holiday/.test(t)) return "Secret Santa";
  if (/valentine/.test(t)) return "Valentine's";
  if (/diwali|festive|festival|rakhi/.test(t)) return "Festive";
  return "";
}

function splitList(str) {
  return String(str || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildLocalAnalysis({ prompt, relationship, interests, hobbies, dislikes, wishlist, ageRange, occasion, budget, receiverName }) {
  const dislikedWords = [
    ...splitList(dislikes),
    ...splitList(wishlist?.dislikes),
    ...splitList(wishlist?.alreadyOwned),
  ]
    .map((w) => w.toLowerCase())
    .filter((w) => w.length > 2);

  const signal = [
    prompt,
    relationship || "",
    interests.join(" "),
    hobbies,
    wishlist?.likes || "",
    wishlist?.hobbies || "",
    (wishlist?.products || []).map((p) => p.title).join(" "),
  ]
    .join(" ")
    .toLowerCase();

  const isMaleHint = /\b(him|his|he|boy|men|man|male|boyfriend|bf|brother|bro|dad|father|papa)\b/i.test(prompt);
  const isFemaleHint = /\b(her|she|girl|women|woman|female|girlfriend|gf|sister|sis|mom|mother)\b/i.test(prompt);
  const feminineOnly = /\b(scrunchie|hair claw|lip gloss|pendant|necklace|earring|dupatta|stole)\b/i;

  const explicitInterests = detectInterests(prompt);
  const activeInterests = explicitInterests.length ? explicitInterests : interests;

  let scored = GIFT_CATALOG.map((item) => {
    const hay = `${item.title} ${item.why} ${item.tags.join(" ")}`.toLowerCase();
    if (dislikedWords.some((w) => hay.includes(w))) return null;
    if (item.price > budget) return null;
    if (isMaleHint && !isFemaleHint && feminineOnly.test(item.title)) return null;

    let score = 50;
    const matched = [];
    for (const tag of item.tags) {
      if (activeInterests.includes(tag) || new RegExp(`\\b${tag}\\b`, "i").test(signal)) {
        score += 24;
        matched.push(tag);
      }
    }
    if (relationship && item.relations.includes(relationship)) score += 10;
    if (ageRange && /(18|19|20|21|22|college|teen)/i.test(ageRange)) {
      if (item.tags.some((t) => ["tech", "coding", "fitness", "jewelry", "creative", "music"].includes(t))) {
        score += 4;
      }
    }
    return {
      ...item,
      score: Math.min(99, score),
      why: matched.length ? `Matches ${matched.slice(0, 2).join(", ")} — ${item.why}` : item.why,
    };
  }).filter(Boolean);

  if (scored.length === 0) {
    scored = [...GIFT_CATALOG]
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

  let giftCombination = null;
  for (let i = 0; i < top.length && !giftCombination; i++) {
    for (let j = i + 1; j < top.length; j++) {
      const total = top[i].price + top[j].price;
      if (total <= budget) {
        giftCombination = {
          title: `${top[i].title} + ${top[j].title}`,
          total_price: total,
          items: [top[i].title, top[j].title],
          why: `Pairs two top-ranked picks strictly inside ₹${budget}.`,
        };
        break;
      }
    }
  }
  if (!giftCombination) {
    giftCombination = {
      title: `${bestOverall.title} + Handwritten Festive Card`,
      total_price: bestOverall.price,
      items: [bestOverall.title, "Festive Wrap & Card"],
      why: `Stays strictly inside ₹${budget} with a personal touch.`,
    };
  }

  const label = receiverName || (relationship ? RELATIONSHIP_META[relationship]?.label : "you");
  const hint = interests[0] || splitList(hobbies)[0] || "thoughtful surprises";
  const giftMessage = `Happy ${occasion || "Secret Santa"}, ${label}! Picked something special inspired by your love for ${hint} — hope it brings a big smile and cozy festive vibes! 🎄✨`;

  return {
    ranked_recommendations: ranked,
    best_overall: { title: bestOverall.title, price: bestOverall.price, why: bestOverall.why },
    best_budget: { title: bestBudget.title, price: bestBudget.price, why: bestBudget.why },
    most_personalized: { title: mostPersonalized.title, price: mostPersonalized.price, why: mostPersonalized.why },
    gift_combination: giftCombination,
    gift_message: giftMessage,
  };
}

export default function GiftAssistant({
  groupId = "",
  matchMember,
  budget = 800,
  autoPrompt = "",
  onAutoPromptUsed,
}) {
  const [input, setInput] = useState("");
  const [showPrefs, setShowPrefs] = useState(false);
  const [ageRange, setAgeRange] = useState("");
  const [hobbies, setHobbies] = useState(matchMember?.wishlist?.hobbies || "");
  const [dislikes, setDislikes] = useState(matchMember?.wishlist?.dislikes || "");
  const [occasionInput, setOccasionInput] = useState("Secret Santa");

  const [context, setContext] = useState({
    relationship: null,
    interests: [],
    occasion: "",
    budget: budget || 800,
  });
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your AI Gift Ranking Agent 🎁 Tell me who you're gifting (girlfriend, mom, sister, friend, dad, relative...), their hobbies, and your budget — I'll return a ranked table, Best Overall / Budget / Personalized picks, a combo, and a ready-to-send gift message!",
      analysis: null,
      engine: "",
    },
  ]);
  const [savedTitles, setSavedTitles] = useState([]);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const profile = useMemo(
    () => ({
      name: matchMember?.name || "",
      interests: matchMember?.interests || [],
      wishlist: matchMember?.wishlist || {},
    }),
    [matchMember]
  );

  const scrollToEnd = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 60);
  };

  const handleReset = () => {
    setContext({ relationship: null, interests: [], occasion: "", budget: budget || 800 });
    setMessages([
      {
        role: "assistant",
        text: "Fresh start! Explain who you want to gift, their interests/hobbies, and your budget.",
        analysis: null,
        engine: "",
      },
    ]);
    setInput("");
  };

  const copyMessage = (text, idx) => {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const sendPrompt = async (rawPrompt) => {
    const cleanPrompt = rawPrompt.trim();
    if (!cleanPrompt || loading) return;

    const newRelation = detectRelationship(cleanPrompt);
    const newInterests = detectInterests(cleanPrompt);
    const newBudget = extractBudget(cleanPrompt, null);
    const newOccasion = detectOccasion(cleanPrompt);

    const isNewQuestion = Boolean(newRelation && newRelation !== context.relationship);
    const nextContext = {
      relationship: newRelation || context.relationship,
      interests:
        isNewQuestion && newInterests.length > 0
          ? newInterests
          : newInterests.length > 0 && newRelation
            ? newInterests
            : Array.from(new Set([...(isNewQuestion ? [] : context.interests), ...newInterests])),
      occasion: newOccasion || (isNewQuestion ? "Secret Santa" : context.occasion || occasionInput || "Secret Santa"),
      budget: newBudget || (isNewQuestion ? budget || 800 : context.budget || budget || 800),
    };

    setContext(nextContext);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: cleanPrompt }]);
    setLoading(true);
    scrollToEnd();

    const relLabel = nextContext.relationship
      ? RELATIONSHIP_META[nextContext.relationship]?.label
      : profile.name || "your recipient";
    const effectiveReceiverName = nextContext.relationship ? relLabel : profile.name || relLabel;

    const effectiveInterests = nextContext.relationship
      ? nextContext.interests
      : nextContext.interests.length
        ? nextContext.interests
        : profile.interests.map((x) => x.toLowerCase());

    let analysis = buildLocalAnalysis({
      prompt: cleanPrompt,
      relationship: nextContext.relationship,
      interests: effectiveInterests,
      hobbies: nextContext.relationship ? "" : hobbies,
      dislikes: nextContext.relationship ? "" : dislikes,
      wishlist: nextContext.relationship ? {} : profile.wishlist,
      ageRange,
      occasion: nextContext.occasion,
      budget: nextContext.budget,
      receiverName: effectiveReceiverName,
    });
    let engine = "AI Gift Ranker (Local Engine)";
    let replyText = `Analyzed preferences for ${relLabel} (${nextContext.occasion}, budget ≤ ₹${nextContext.budget}). Here's your ranked breakdown!`;

    if (isApiConfigured) {
      try {
        const data = await api.suggestGifts({
          group_id: groupId,
          prompt: cleanPrompt,
          receiver_name: profile.name || relLabel,
          relationship: nextContext.relationship || "",
          occasion: nextContext.occasion,
          age_range: ageRange.trim(),
          interests: nextContext.interests.length ? nextContext.interests : profile.interests,
          hobbies: splitList(hobbies),
          dislikes: splitList(dislikes),
          wishlist: profile.wishlist,
          budget_inr: nextContext.budget,
          history: messages.filter((m) => m.role === "user").map((m) => m.text),
        });
        if (data.engine === "strands-agents") {
          engine = "AWS Strands Agents";
        } else if (data.engine === "amazon-bedrock") {
          engine = "Amazon Bedrock (Nova Lite)";
        } else if (data.engine === "gemini-ai") {
          engine = "Google Gemini AI";
        } else if (data.engine === "openai-ai") {
          engine = "OpenAI Gift Agent";
        } else {
          engine = "Smart Gift Ranker API";
        }
        if (Array.isArray(data.ranked_recommendations) && data.ranked_recommendations.length > 0) {
          analysis = {
            ranked_recommendations: data.ranked_recommendations,
            best_overall: data.best_overall || analysis.best_overall,
            best_budget: data.best_budget || analysis.best_budget,
            most_personalized: data.most_personalized || analysis.most_personalized,
            gift_combination: data.gift_combination || analysis.gift_combination,
            gift_message: data.gift_message || analysis.gift_message,
            raw_ai_note: data.raw_ai_note || "",
          };
        }
        if (data.preferences_loaded_from_db) {
          replyText += " (Loaded receiver's private wishlist from DynamoDB.)";
        }
      } catch {
        // Keep local ranked analysis if backend isn't reachable
      }
    }

    setMessages((prev) => [
      ...prev,
      { role: "assistant", text: replyText, analysis, engine, budget: nextContext.budget },
    ]);
    setLoading(false);
    scrollToEnd();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const autoRanRef = useRef("");
  useEffect(() => {
    if (!autoPrompt || autoRanRef.current === autoPrompt) return;
    autoRanRef.current = autoPrompt;
    const timer = setTimeout(() => {
      sendPrompt(autoPrompt);
      onAutoPromptUsed?.();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrompt]);

  const toggleSave = (title) => {
    setSavedTitles((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="emerald-card" style={{ padding: "24px" }}>
        <div className="card-head-row" style={{ flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
          <div>
            <div className="pill-badge" style={{ marginBottom: "8px" }}>✨ Ranked AI Gift Agent</div>
            <h1 className="dash-title" style={{ fontSize: "1.9rem", marginBottom: "4px" }}>
              Personalized <span style={{ color: "var(--gold)" }}>Gift Ranking</span> for Anyone
            </h1>
            <p className="panel-sub" style={{ marginBottom: 0 }}>
              Analyzes interests, hobbies, dislikes, wishlist, occasion &amp; budget — returns ranked
              picks, best combo, and a personalized card message.
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            {savedTitles.length > 0 && (
              <span className="status-badge">❤️ Saved: {savedTitles.length}</span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowPrefs((v) => !v)}
            >
              {showPrefs ? "Hide Details" : "⚙️ Receiver Details"}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
              🔄 New Chat
            </button>
          </div>
        </div>

        {/* Optional Structured Preference Inputs */}
        {showPrefs && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "10px",
              padding: "12px",
              marginBottom: "14px",
              borderRadius: "12px",
              background: "var(--card-dark)",
              border: "1px solid var(--border)",
            }}
          >
            <div>
              <label>Occasion</label>
              <input
                value={occasionInput}
                onChange={(e) => setOccasionInput(e.target.value)}
                placeholder="Secret Santa, Birthday..."
                style={{ marginBottom: 0 }}
              />
            </div>
            <div>
              <label>Age Range (optional)</label>
              <input
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                placeholder="e.g. 18-22 (college)"
                style={{ marginBottom: 0 }}
              />
            </div>
            <div>
              <label>Hobbies</label>
              <input
                value={hobbies}
                onChange={(e) => setHobbies(e.target.value)}
                placeholder="Coding, reading, gym..."
                style={{ marginBottom: 0 }}
              />
            </div>
            <div>
              <label>Dislikes (Avoid)</label>
              <input
                value={dislikes}
                onChange={(e) => setDislikes(e.target.value)}
                placeholder="Perfume, neon colors..."
                style={{ marginBottom: 0 }}
              />
            </div>
          </div>
        )}

        {/* Active Context Pills */}
        {(context.relationship || context.interests.length > 0 || context.occasion) && (
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
            {context.relationship && (
              <span className="status-badge">
                {RELATIONSHIP_META[context.relationship]?.icon} For: {RELATIONSHIP_META[context.relationship]?.label}
              </span>
            )}
            {context.occasion && <span className="status-badge">🎉 {context.occasion}</span>}
            {ageRange && <span className="status-badge">🎂 {ageRange}</span>}
            {context.interests.map((tag) => (
              <span className="status-badge pending" key={tag}>#{tag}</span>
            ))}
            <span className="status-badge">💰 ≤ ₹{context.budget}</span>
          </div>
        )}

        {/* Chat Thread */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            maxHeight: "560px",
            overflowY: "auto",
            paddingRight: "4px",
            marginBottom: "14px",
          }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                gap: "10px",
              }}
            >
              <div
                style={{
                  maxWidth: msg.role === "user" ? "78%" : "100%",
                  background: msg.role === "user" ? "rgba(246, 201, 94, 0.16)" : "var(--card-dark)",
                  border: `1px solid ${msg.role === "user" ? "rgba(246, 201, 94, 0.4)" : "var(--border)"}`,
                  borderRadius: "14px",
                  padding: "12px 14px",
                  fontSize: "0.93rem",
                  lineHeight: 1.5,
                }}
              >
                {msg.role === "assistant" && msg.engine && (
                  <div style={{ fontSize: "0.72rem", color: "var(--gold)", marginBottom: "4px", fontWeight: 600 }}>
                    ✨ {msg.engine}
                  </div>
                )}
                {msg.text}
              </div>

              {msg.analysis && (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {/* 1. Ranked Table */}
                  <div style={{ overflowX: "auto", borderRadius: "12px", border: "1px solid var(--border)" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                      <thead>
                        <tr style={{ background: "rgba(246,201,94,0.1)", color: "var(--gold-soft)", textAlign: "left" }}>
                          <th style={{ padding: "10px 12px" }}>#</th>
                          <th style={{ padding: "10px 12px" }}>Recommendation</th>
                          <th style={{ padding: "10px 12px" }}>Budget</th>
                          <th style={{ padding: "10px 12px" }}>Why</th>
                          <th style={{ padding: "10px 12px" }}>Links</th>
                        </tr>
                      </thead>
                      <tbody>
                        {msg.analysis.ranked_recommendations.map((item) => {
                          const isSaved = savedTitles.includes(item.title);
                          const q = encodeURIComponent(item.query || item.title);
                          return (
                            <tr key={`${idx}-${item.title}`} style={{ borderTop: "1px solid var(--border)" }}>
                              <td style={{ padding: "10px 12px", fontWeight: 700, color: "var(--gold)" }}>
                                #{item.rank}
                              </td>
                              <td style={{ padding: "10px 12px", fontWeight: 600 }}>
                                {item.title}{" "}
                                <button
                                  type="button"
                                  className="heart-btn"
                                  onClick={() => toggleSave(item.title)}
                                  title="Save gift"
                                  style={{ marginLeft: "4px" }}
                                >
                                  {isSaved ? "❤️" : "🤍"}
                                </button>
                              </td>
                              <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                                <span className="price-pill">₹{item.price}</span>
                              </td>
                              <td style={{ padding: "10px 12px", color: "var(--muted)" }}>{item.why}</td>
                              <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                                <a className="idea-link" href={`https://www.amazon.in/s?k=${q}`} target="_blank" rel="noreferrer">
                                  Amazon ↗
                                </a>
                                {" • "}
                                <a className="idea-link" href={`https://www.flipkart.com/search?q=${q}`} target="_blank" rel="noreferrer">
                                  Flipkart ↗
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* 2. Best Overall / Best Budget / Most Personalized */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "10px" }}>
                    {[
                      { badge: "🏆 Best Overall", item: msg.analysis.best_overall },
                      { badge: "💰 Best Budget", item: msg.analysis.best_budget },
                      { badge: "🎯 Most Personalized", item: msg.analysis.most_personalized },
                    ].map(({ badge, item }) =>
                      item ? (
                        <div className="ai-gift-card" key={badge}>
                          <span className="status-badge">{badge}</span>
                          <div className="ai-gift-title" style={{ fontSize: "0.93rem" }}>{item.title}</div>
                          <div className="rule-desc" style={{ margin: 0 }}>{item.why}</div>
                          <span className="price-pill" style={{ alignSelf: "flex-start" }}>₹{item.price}</span>
                        </div>
                      ) : null
                    )}
                  </div>

                  {/* 3. Gift Combination + Personalized Card Message */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "10px" }}>
                    {msg.analysis.gift_combination && (
                      <div className="rule-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "6px", padding: "12px 14px", marginBottom: 0 }}>
                        <div className="card-head-row" style={{ width: "100%" }}>
                          <span className="status-badge">🎁 Gift Combination</span>
                          <span className="price-pill">₹{msg.analysis.gift_combination.total_price}</span>
                        </div>
                        <strong style={{ fontSize: "0.92rem" }}>{msg.analysis.gift_combination.title}</strong>
                        <span className="rule-desc">{msg.analysis.gift_combination.why}</span>
                      </div>
                    )}

                    {msg.analysis.gift_message && (
                      <div className="rule-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "6px", padding: "12px 14px", marginBottom: 0 }}>
                        <div className="card-head-row" style={{ width: "100%" }}>
                          <span className="status-badge pending">💌 Personalized Gift Message</span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => copyMessage(msg.analysis.gift_message, idx)}
                          >
                            {copiedIdx === idx ? "✅ Copied!" : "📋 Copy"}
                          </button>
                        </div>
                        <span style={{ fontSize: "0.88rem", lineHeight: 1.45, fontStyle: "italic" }}>
                          &ldquo;{msg.analysis.gift_message}&rdquo;
                        </span>
                      </div>
                    )}
                  </div>

                  {msg.analysis.raw_ai_note && (
                    <div className="rule-card" style={{ flexDirection: "column", alignItems: "flex-start", padding: "10px 14px", whiteSpace: "pre-wrap" }}>
                      <span className="status-badge">🤖 AI Note</span>
                      <span style={{ fontSize: "0.86rem" }}>{msg.analysis.raw_ai_note}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Prompt Input */}
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Explain your situation... e.g. 'college friend who loves coding and reading, budget 800'"
            style={{ flex: 1, minWidth: "240px", marginBottom: 0, padding: "13px 16px" }}
          />
          <button type="submit" className="btn btn-gold" disabled={loading}>
            {loading ? "Ranking..." : "✨ Ask AI"}
          </button>
        </form>

        <p style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "10px", marginBottom: 0 }}>
          💡 Prices are <strong>estimated ranges only</strong> — always verify live prices on Amazon.in / Flipkart.
        </p>
      </div>
    </div>
  );
}
