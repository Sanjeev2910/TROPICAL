import { useEffect, useMemo, useRef, useState } from "react";
import { api, isApiConfigured } from "../../services/api";

const RELATIONSHIP_META = {
  girlfriend: { label: "Girlfriend", icon: "ðŸ’", regex: /\b(girlfriend|gf|partner|wife|fiancee|crush|babe|lover)\b/i },
  boyfriend: { label: "Boyfriend", icon: "ðŸ’™", regex: /\b(boyfriend|bf|husband|hubby|fiance)\b/i },
  mom: { label: "Mom", icon: "ðŸ‘©", regex: /\b(mom|mother|maa|mummy|mama|ammi|aai)\b/i },
  dad: { label: "Dad", icon: "ðŸ‘¨", regex: /\b(dad|father|papa|baba|abba|appa)\b/i },
  sister: { label: "Sister", icon: "ðŸ‘§", regex: /\b(sister|sis|didi|behen|bhen)\b/i },
  brother: { label: "Brother", icon: "ðŸ§‘", regex: /\b(brother|bro|bhai|bhaiya)\b/i },
  friend: { label: "Friend", icon: "ðŸ¤", regex: /\b(friend|bestie|bestfriend|bff|buddy|mate|dost|yaar|colleague|coworker|roommate|classmate)\b/i },
  relative: { label: "Relative", icon: "ðŸ¡", regex: /\b(relative|relatives|family|uncle|aunt|aunty|aunti|chacha|chachi|mama|mami|bua|fufa|grandma|grandpa|dadi|dada|nani|nana|cousin|teacher|sir|maam|mam|boss|kid|kids|child|niece|nephew)\b/i },
};

const INTEREST_KEYWORDS = {
  jewelry: /\b(jewelry|jewellery|necklace|pendant|earring|earrings|bracelet|ring|gold|silver|aesthetic|cute)\b/i,
  skincare: /\b(skincare|skin|makeup|beauty|lipstick|gloss|perfume|fragrance|selfcare|self-care|spa)\b/i,
  fitness: /\b(fitness|fit|gym|workout|run|running|sport|sports|yoga|protein|health|cardio)\b/i,
  tech: /\b(tech|gadget|gadgets|code|coding|gaming|gamer|laptop|phone|earbud|earbuds|headphone|smart|usb)\b/i,
  books: /\b(book|books|read|reading|novel|novels|manga|journal|diary|stationery|write|writing)\b/i,
  creative: /\b(creative|art|artist|paint|painting|sketch|draw|craft|diy|decor|candle|candles|photo|photography)\b/i,
  foodie: /\b(coffee|chai|tea|chocolate|chocolates|sweet|sweets|snack|food|foodie|cook|cooking|baking|kitchen)\b/i,
  travel: /\b(travel|trip|hike|hiking|bag|bags|backpack|music|song|songs|guitar)\b/i,
};

// Curated trending Indian gifts with real product titles & tags for smart filtering
const TRENDING_CATALOG = [
  // Girlfriend
  { title: "Minimalist Heart / Initial Pendant Necklace", category: "Trending Jewelry", relations: ["girlfriend", "sister"], tags: ["jewelry", "aesthetic"], estMin: 349, estMax: 699, reason: "Dainty everyday necklace that feels personal, romantic, and super trendy right now.", query: "minimalist heart initial pendant necklace women" },
  { title: "Scented Soy Candle + Fairy Lights Gift Hamper", category: "Cozy Aesthetic", relations: ["girlfriend", "sister", "mom", "friend", "relative"], tags: ["creative", "skincare"], estMin: 399, estMax: 799, reason: "Creates a warm, cozy room vibe â€” one of the most-gifted aesthetic hampers under â‚¹1000.", query: "scented soy candle gift hamper fairy lights" },
  { title: "Lip Gloss, Hand Cream & Satin Scrunchie Self-Care Box", category: "Beauty & Self-Care", relations: ["girlfriend", "sister", "friend"], tags: ["skincare", "jewelry"], estMin: 399, estMax: 749, reason: "Cute ready-to-gift self-care combo she can actually use every single day.", query: "self care gift hamper lip gloss scrunchie women" },
  { title: "Mini Aesthetic Shoulder / Sling Bag", category: "Trending Fashion", relations: ["girlfriend", "sister"], tags: ["travel", "jewelry"], estMin: 599, estMax: 999, reason: "Chic everyday bag that pairs with college outfits, dates, and festive looks.", query: "minimalist women mini sling bag aesthetic" },
  { title: "LED Photo Clip String Lights + Cute Desk Frame", category: "Memory Gift", relations: ["girlfriend", "friend", "sister", "boyfriend"], tags: ["creative", "travel"], estMin: 299, estMax: 599, reason: "Clip your favorite memories together for a heartfelt surprise without blowing the budget.", query: "led photo clip string lights gift" },
  { title: "Personalized Name Mug + Ferrero / Chocolate Bouquet", category: "Sweet Surprise", relations: ["girlfriend", "boyfriend", "sister", "friend"], tags: ["foodie"], estMin: 449, estMax: 849, reason: "Classic romantic favorite combining a keepsake mug with everyone's favorite chocolates.", query: "chocolate gift hamper ceramic mug" },
  { title: "Rose Crystal Touch Lamp (USB Rechargeable)", category: "Trending Decor", relations: ["girlfriend", "mom", "sister"], tags: ["creative", "tech"], estMin: 449, estMax: 899, reason: "Viral bedside glow lamp that casts pretty ambient patterns at night.", query: "crystal rose diamond touch table lamp" },

  // Boyfriend
  { title: "Minimalist Leather Wallet & Metal Keychain Gift Box", category: "Everyday Classic", relations: ["boyfriend", "dad", "brother"], tags: ["travel"], estMin: 449, estMax: 899, reason: "Practical everyday upgrade packed neatly in a ready-to-gift box.", query: "men leather wallet keychain gift box" },
  { title: "Classic Minimal Dial Analog Wristwatch", category: "Trending Style", relations: ["boyfriend", "dad", "brother"], tags: ["jewelry"], estMin: 699, estMax: 1199, reason: "Clean timeless watch that elevates both casual and formal outfits.", query: "men minimalist analog watch leather strap" },
  { title: "Long-Lasting Men's Perfume & Grooming Combo", category: "Grooming", relations: ["boyfriend", "brother", "dad"], tags: ["skincare"], estMin: 499, estMax: 999, reason: "Popular daily fragrance set that feels luxe while staying affordable.", query: "men perfume gift set combo india" },
  { title: "Matte Black Vacuum Insulated Tumbler (750ml)", category: "Daily Utility", relations: ["boyfriend", "brother", "dad", "friend"], tags: ["fitness", "travel", "foodie"], estMin: 499, estMax: 899, reason: "Keeps coffee hot or gym water ice-cold for hours with a sleek matte look.", query: "matte black insulated steel tumbler bottle" },
  { title: "Compact Crossbody Sling Bag (Everyday Carry)", category: "Trending Carry", relations: ["boyfriend", "brother", "friend"], tags: ["travel", "tech"], estMin: 549, estMax: 999, reason: "Fits phone, wallet, earbuds, and charger cleanly on trips or daily commutes.", query: "men crossbody sling bag everyday" },

  // Mom
  { title: "Handcrafted Ceramic Tea & Coffee Cup Set (Set of 4/6)", category: "Home & Tea Time", relations: ["mom", "relative"], tags: ["foodie", "creative"], estMin: 499, estMax: 899, reason: "Warm, classy upgrade for her morning chai and hosting guests.", query: "handcrafted ceramic tea cup set gift box" },
  { title: "Elegant Floral Silk-Blend Dupatta / Stole", category: "Fashion", relations: ["mom", "sister", "relative"], tags: ["jewelry"], estMin: 499, estMax: 999, reason: "Graceful, lightweight ethnic accessory she can wear for family gatherings and winter outings.", query: "floral silk blend stole dupatta women gift" },
  { title: "Ceramic Aromatherapy Diffuser + Lavender Oil Set", category: "Wellness", relations: ["mom", "relative", "girlfriend"], tags: ["skincare", "creative"], estMin: 399, estMax: 749, reason: "Relaxing spa-like scent that helps unwind after a busy day.", query: "ceramic aroma diffuser essential oil gift set" },
  { title: "Personalized Wooden Family Photo Frame", category: "Memory Gift", relations: ["mom", "dad", "relative"], tags: ["creative"], estMin: 349, estMax: 699, reason: "Thoughtful emotional keepsake that brightens any living room wall or table.", query: "personalized wooden photo frame gift" },

  // Dad
  { title: "Leather Wallet & Reversible Belt Combo Gift Set", category: "Classic Combo", relations: ["dad", "boyfriend"], tags: ["travel"], estMin: 599, estMax: 1099, reason: "Timeless practical gift box that dads genuinely use every single day.", query: "men leather belt wallet combo gift box" },
  { title: "Executive Hardcover Diary & Metal Pen Gift Set", category: "Desk Classic", relations: ["dad", "relative", "friend"], tags: ["books"], estMin: 349, estMax: 699, reason: "Clean, classy stationery set great for work notes and daily planning.", query: "executive diary metal pen gift set" },
  { title: "Memory Foam Cushioned Home Slippers", category: "Comfort Pick", relations: ["dad", "mom", "relative"], tags: ["fitness"], estMin: 449, estMax: 799, reason: "Super comfy everyday footwear that feels genuinely caring and thoughtful.", query: "memory foam soft home slippers" },

  // Sister
  { title: "Pastel Hair Claw Clips & Satin Scrunchie Gift Box", category: "Trending Cute", relations: ["sister", "girlfriend", "friend"], tags: ["jewelry", "skincare"], estMin: 249, estMax: 499, reason: "Viral everyday hair accessories in soft pastel shades packed like a boutique box.", query: "pastel hair claw clips satin scrunchie gift box" },
  { title: "Dainty Charm Bracelet / Gold-Tone Hoop Earrings", category: "Jewelry", relations: ["sister", "girlfriend"], tags: ["jewelry"], estMin: 299, estMax: 599, reason: "Minimal, trendy pieces that look way more expensive than they are.", query: "dainty charm bracelet hoop earrings women" },
  { title: "Aesthetic Canvas Tote Bag + Pastel Gel Pen Set", category: "College & Daily", relations: ["sister", "friend"], tags: ["books", "creative", "travel"], estMin: 349, estMax: 649, reason: "Cute roomy tote for books, college, or cafe runs paired with smooth pastel pens.", query: "aesthetic canvas tote bag women" },

  // Brother
  { title: "RGB LED Strip Lights for Desk / Gaming Setup", category: "Desk & Gaming", relations: ["brother", "boyfriend", "friend"], tags: ["tech", "creative"], estMin: 299, estMax: 649, reason: "Instantly upgrades any bedroom, study table, or gaming setup vibe.", query: "rgb led strip light desk gaming room" },
  { title: "Classic Cotton Cap + UV Sunglasses Combo", category: "Street Style", relations: ["brother", "boyfriend", "friend"], tags: ["travel", "fitness"], estMin: 399, estMax: 749, reason: "Easy everyday style combo for college, bike rides, and weekend outings.", query: "men cap sunglasses combo" },

  // Friend / Universal
  { title: "Trending Card Game (UNO Flip / Monopoly Deal)", category: "Fun & Hangout", relations: ["friend", "brother", "sister", "relative"], tags: ["creative"], estMin: 249, estMax: 499, reason: "Guaranteed laughs on hostel nights, family trips, and weekend hangouts.", query: "uno flip monopoly deal card game" },
  { title: "Compact Portable Mini Bluetooth Speaker", category: "Trending Audio", relations: ["friend", "brother", "boyfriend"], tags: ["tech", "travel"], estMin: 499, estMax: 999, reason: "Punchy mini speaker perfect for rooms, picnics, and travel playlists.", query: "compact portable mini bluetooth speaker under 1000" },
  { title: "Artisan Coffee & Dark Chocolate Gift Box", category: "Gourmet Treat", relations: ["friend", "mom", "dad", "relative", "girlfriend"], tags: ["foodie"], estMin: 349, estMax: 699, reason: "Crowd-pleasing festive box that feels thoughtful even if you're unsure of sizes.", query: "artisan coffee dark chocolate gift hamper" },
  { title: "Mini Ceramic Desk Plant / Faux Succulent Trio", category: "Desk Aesthetic", relations: ["friend", "mom", "sister", "relative"], tags: ["creative", "books"], estMin: 299, estMax: 599, reason: "Zero-fuss greenery that brightens study desks, shelves, and office tables.", query: "mini ceramic succulent desk plant gift" },

  // Fitness
  { title: "Loop Resistance Bands Set (5 Tension Levels)", category: "Fitness Gear", relations: ["friend", "brother", "sister", "girlfriend", "boyfriend"], tags: ["fitness"], estMin: 249, estMax: 499, reason: "Lightweight home, hostel, or gym workout essential that fits in any bag.", query: "resistance bands set 5 levels workout" },
  { title: "Leakproof Steel Gym Shaker / Sipper (700ml)", category: "Hydration", relations: ["friend", "brother", "boyfriend", "sister", "girlfriend"], tags: ["fitness"], estMin: 299, estMax: 599, reason: "Must-have daily workout bottle with sleek matte styling.", query: "steel gym shaker sipper bottle 700ml" },
  { title: "Speed Jump Rope + Microfiber Gym Towel Combo", category: "Cardio Combo", relations: ["friend", "brother", "boyfriend", "sister"], tags: ["fitness"], estMin: 349, estMax: 649, reason: "Smart active combo for warmups, stamina, and daily fitness goals.", query: "speed jump rope microfiber gym towel" },
  { title: "Anti-Slip Yoga & Home Workout Mat (6mm)", category: "Fitness Upgrade", relations: ["girlfriend", "mom", "sister", "friend", "dad"], tags: ["fitness"], estMin: 499, estMax: 949, reason: "Comfortable cushioned mat for yoga, stretching, and home workouts.", query: "anti slip yoga mat 6mm carry strap" },

  // Tech / Books / Creative / Relatives
  { title: "Magnetic Cable Organizer + Braided USB-C Cable", category: "Tech Gadget", relations: ["friend", "brother", "boyfriend"], tags: ["tech"], estMin: 299, estMax: 549, reason: "Solves messy desk wires instantly â€” super useful for students and coders.", query: "magnetic cable organizer braided usb c cable" },
  { title: "Foldable Aluminum Phone & Tablet Stand", category: "Desk Tech", relations: ["friend", "dad", "brother", "boyfriend", "relative"], tags: ["tech"], estMin: 299, estMax: 549, reason: "Sturdy stand for video calls, study streams, and binge-watching.", query: "foldable aluminum phone tablet stand" },
  { title: "Bestselling Paperback + Magnetic Bookmark Set", category: "Book Lover", relations: ["friend", "sister", "girlfriend", "mom"], tags: ["books"], estMin: 299, estMax: 549, reason: "Thoughtful personal gift with cozy reading charm.", query: "bestselling paperback book magnetic bookmarks" },
  { title: "Rechargeable Clip-On Warm Book Reading Light", category: "Reading Gear", relations: ["friend", "sister", "dad", "mom"], tags: ["books", "tech"], estMin: 349, estMax: 599, reason: "Great for late-night reading without disturbing anyone else.", query: "rechargeable clip on book reading light" },
  { title: "Watercolor Paint & Fine Brush Starter Kit", category: "Creative Art", relations: ["sister", "girlfriend", "friend", "relative"], tags: ["creative"], estMin: 349, estMax: 699, reason: "Complete creative starter box for sketching, painting, and relaxing.", query: "watercolor paint palette brush kit" },
  { title: "Assorted Dry Fruits & Gourmet Chocolates Festive Box", category: "Family Favorite", relations: ["relative", "mom", "dad"], tags: ["foodie"], estMin: 449, estMax: 899, reason: "Safe, premium crowd-pleaser loved across every age group in Indian families.", query: "assorted dry fruits chocolate gift box festive" },
  { title: "Soft Plush Fleece Throw Blanket", category: "Cozy Home", relations: ["relative", "mom", "dad", "girlfriend"], tags: ["creative"], estMin: 499, estMax: 949, reason: "Warm, cozy gift perfect for winters, movie nights, and family homes.", query: "soft plush fleece throw blanket winter" },
  { title: "Insulated Thermal Steel Tea Flask Set", category: "Practical Gift", relations: ["relative", "dad", "mom"], tags: ["foodie", "travel"], estMin: 449, estMax: 899, reason: "Sleek vacuum flask set great for travel, morning walks, and family guests.", query: "insulated thermal steel flask gift set" },
];

function extractBudget(text, fallbackBudget) {
  const patterns = [
    /(?:â‚¹|rs\.?|inr|budget|under|below|within|upto|up\s+to|max)\s*[:-]?\s*(\d{2,5})/i,
    /(\d{2,5})\s*(?:rs\.?|inr|rupees?|â‚¹)/i,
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
  if (/christmas|secret santa|xmas|holiday/.test(t)) return "Secret Santa / Christmas";
  if (/valentine/.test(t)) return "Valentine's";
  if (/diwali|festive|festival|rakhi|rakshabandhan/.test(t)) return "Festive";
  if (/farewell|graduation/.test(t)) return "Farewell / Milestone";
  return "";
}

function recommendGifts({ relationship, interests, budget, dislikes }) {
  const dislikedWords = String(dislikes || "")
    .toLowerCase()
    .split(",")
    .map((w) => w.trim())
    .filter((w) => w.length > 2);

  const scored = TRENDING_CATALOG.map((item) => {
    const text = `${item.title} ${item.category} ${item.reason}`.toLowerCase();
    if (dislikedWords.some((w) => text.includes(w))) return { item, score: -100 };

    let score = 0;
    if (relationship && item.relations.includes(relationship)) score += 5;
    interests.forEach((tag) => {
      if (item.tags.includes(tag)) score += 4;
    });
    if (item.estMin <= budget) score += 2;
    if (item.estMax <= budget) score += 1;
    // Slight bonus if nothing matched so friendly universal gifts appear
    if (!relationship && interests.length === 0 && item.relations.includes("friend")) score += 2;

    return { item, score };
  })
    .filter((x) => x.score >= 0 && x.item.estMin <= budget)
    .sort((a, b) => b.score - a.score);

  const top = (scored.length > 0 ? scored : TRENDING_CATALOG.map((item) => ({ item, score: 0 })))
    .slice(0, 4)
    .map(({ item }) => ({
      ...item,
      estMin: Math.min(budget, item.estMin),
      estMax: Math.min(budget, item.estMax),
    }));

  return top;
}

export default function GiftAssistant({ matchMember, budget = 800, autoPrompt = "", onAutoPromptUsed }) {
  const [input, setInput] = useState("");
  const [context, setContext] = useState({
    relationship: null,
    interests: [],
    occasion: "",
    budget: budget || 800,
  });
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your AI Gift Agent ðŸŽ Tell me who you're gifting (girlfriend, mom, sister, friend, dad, relative...), the occasion, what they like, and your budget â€” I'll suggest trending gift ideas right away!",
      gifts: [],
      engine: "",
    },
  ]);
  const [savedTitles, setSavedTitles] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const profile = useMemo(
    () => ({
      name: matchMember?.name || "your recipient",
      interests: matchMember?.interests || [],
      dislikes: matchMember?.wishlist?.dislikes || "",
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
        text: "Fresh start! Who are you buying a gift for today, what's the occasion, and what's your budget?",
        gifts: [],
        engine: "",
      },
    ]);
    setInput("");
  };

  const sendPrompt = async (rawPrompt) => {
    const cleanPrompt = rawPrompt.trim();
    if (!cleanPrompt || loading) return;

    const newRelation = detectRelationship(cleanPrompt);
    const newInterests = detectInterests(cleanPrompt);
    const newBudget = extractBudget(cleanPrompt, null);
    const newOccasion = detectOccasion(cleanPrompt);

    const nextContext = {
      relationship: newRelation || context.relationship,
      interests: Array.from(new Set([...context.interests, ...newInterests])),
      occasion: newOccasion || context.occasion,
      budget: newBudget || context.budget || budget || 800,
    };

    setContext(nextContext);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: cleanPrompt }]);
    setLoading(true);
    scrollToEnd();

    let gifts = recommendGifts({
      relationship: nextContext.relationship,
      interests: nextContext.interests,
      budget: nextContext.budget,
      dislikes: profile.dislikes,
    });

    const relLabel = nextContext.relationship
      ? RELATIONSHIP_META[nextContext.relationship]?.label
      : "your recipient";
    const interestNote =
      nextContext.interests.length > 0
        ? ` focused on ${nextContext.interests.join(", ")}`
        : "";
    const occasionNote = nextContext.occasion ? ` for ${nextContext.occasion}` : "";

    let replyText = `Here are ${gifts.length} trending gift picks for **${relLabel}**${occasionNote}${interestNote} under **â‚¹${nextContext.budget}**! You can tell me more (like their hobbies, favorite color, or a new budget) to refine these further.`;
    let engine = "AI Gift Agent (Trending Picks)";

    if (isApiConfigured) {
      try {
        const data = await api.suggestGifts({
          prompt: cleanPrompt,
          receiver_name: relLabel,
          relationship: nextContext.relationship || "",
          occasion: nextContext.occasion,
          interests: nextContext.interests.length ? nextContext.interests : profile.interests,
          dislikes: profile.dislikes,
          budget_inr: nextContext.budget,
          history: messages.filter((m) => m.role === "user").map((m) => m.text),
        });
        if (data.engine === "strands-agents") {
          engine = "AWS Strands Agents";
        }
        if (typeof data.suggestions === "string" && data.suggestions.trim()) {
          replyText = data.suggestions.trim();
        } else if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          gifts = data.suggestions.map((s) => ({
            category: s.category || "Trending Pick",
            title: s.title,
            reason: s.reason || `Trending ${relLabel.toLowerCase()} gift under â‚¹${nextContext.budget}.`,
            estMin: Math.min(nextContext.budget, Math.max(99, Math.round((s.price || nextContext.budget) * 0.8))),
            estMax: Math.min(nextContext.budget, s.price || nextContext.budget),
            query: s.title,
          }));
        }
      } catch {
        // Keep trending local picks if backend isn't connected
      }
    }

    setMessages((prev) => [
      ...prev,
      { role: "assistant", text: replyText, gifts, engine, budget: nextContext.budget },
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
      {/* Header & Input */}
      <div className="emerald-card" style={{ padding: "24px" }}>
        <div className="card-head-row" style={{ flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
          <div>
            <div className="pill-badge" style={{ marginBottom: "8px" }}>âœ¨ Conversational AI Gift Agent</div>
            <h1 className="dash-title" style={{ fontSize: "1.9rem", marginBottom: "4px" }}>
              Find Trending Gifts for <span style={{ color: "var(--gold)" }}>Anyone</span>
            </h1>
            <p className="panel-sub" style={{ marginBottom: 0 }}>
              Girlfriend, Mom, Dad, Sister, Brother, Best Friend, or Relatives â€” explain your
              situation and budget, and keep chatting to refine!
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            {savedTitles.length > 0 && (
              <span className="status-badge">â¤ï¸ Saved: {savedTitles.length}</span>
            )}
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
              ðŸ”„ New Chat
            </button>
          </div>
        </div>

        {/* Active Conversation Memory Pills */}
        {(context.relationship || context.interests.length > 0 || context.occasion) && (
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
            {context.relationship && (
              <span className="status-badge">
                {RELATIONSHIP_META[context.relationship]?.icon} For: {RELATIONSHIP_META[context.relationship]?.label}
              </span>
            )}
            {context.occasion && <span className="status-badge">ðŸŽ‰ {context.occasion}</span>}
            {context.interests.map((tag) => (
              <span className="status-badge pending" key={tag}>
                #{tag}
              </span>
            ))}
            <span className="status-badge">ðŸ’° â‰¤ â‚¹{context.budget}</span>
          </div>
        )}

        {/* Chat Thread */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            maxHeight: "520px",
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
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.role === "assistant" && msg.engine && (
                  <div style={{ fontSize: "0.72rem", color: "var(--gold)", marginBottom: "4px", fontWeight: 600 }}>
                    âœ¨ {msg.engine}
                  </div>
                )}
                {msg.text.replace(/\*\*/g, "")}
              </div>

              {msg.gifts && msg.gifts.length > 0 && (
                <div
                  style={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: "10px",
                  }}
                >
                  {msg.gifts.map((item) => {
                    const isSaved = savedTitles.includes(item.title);
                    const amazonUrl = `https://www.amazon.in/s?k=${encodeURIComponent(item.query)}`;
                    const flipkartUrl = `https://www.flipkart.com/search?q=${encodeURIComponent(item.query)}`;

                    return (
                      <div className="ai-gift-card" key={`${idx}-${item.title}`}>
                        <div className="ai-gift-top">
                          <span className="status-badge">{item.category}</span>
                          <button
                            type="button"
                            className="heart-btn"
                            onClick={() => toggleSave(item.title)}
                            title="Save gift"
                          >
                            {isSaved ? "â¤ï¸" : "ðŸ¤"}
                          </button>
                        </div>

                        <div className="ai-gift-title" style={{ fontSize: "0.95rem" }}>
                          {item.title}
                        </div>
                        <p className="rule-desc" style={{ margin: 0 }}>{item.reason}</p>

                        <div className="rule-card" style={{ margin: "4px 0", padding: "6px 10px" }}>
                          <span style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
                            Est. price (verify live)
                          </span>
                          <span className="price-pill">â‚¹{item.estMin}â€“â‚¹{item.estMax}</span>
                        </div>

                        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                          <a className="idea-link" href={amazonUrl} target="_blank" rel="noreferrer">
                            Check Amazon.in â†—
                          </a>
                          <a className="idea-link" href={flipkartUrl} target="_blank" rel="noreferrer">
                            Check Flipkart â†—
                          </a>
                        </div>
                      </div>
                    );
                  })}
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
            placeholder="Explain your situation... e.g. 'birthday gift for girlfriend under 1000' or 'she loves jewelry & candles'"
            style={{ flex: 1, minWidth: "240px", marginBottom: 0, padding: "13px 16px" }}
          />
          <button type="submit" className="btn btn-gold" disabled={loading}>
            {loading ? "Thinking..." : "âœ¨ Ask AI"}
          </button>
        </form>

        <p style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "10px", marginBottom: 0 }}>
          ðŸ’¡ Prices are <strong>estimated ranges only</strong> â€” always verify live prices on Amazon.in.
        </p>
      </div>
    </div>
  );
}
