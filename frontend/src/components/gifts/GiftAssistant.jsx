import { useMemo, useState } from "react";

const TOPIC_CATALOG = {
  girlfriend: [
    { name: "Minimalist Heart Pendant Necklace", why: "Dainty everyday jewelry that feels personal", w: 0.55 },
    { name: "Scented Soy Candle Gift Set", why: "Cozy aesthetic vibe for relaxing evenings", w: 0.45 },
    { name: "Customized Photo Frame or Polaroid Stand", why: "Keeps shared memories right on her desk", w: 0.5 },
    { name: "Velvet Jewelry Organizer Box", why: "Compact, classy storage for rings and earrings", w: 0.65 },
    { name: "Artisan Coffee & Dark Chocolate Hamper", why: "Sweet gourmet pick great for gifting", w: 0.6 },
    { name: "Pastel Insulated Sipper Tumbler", why: "Trendy, practical bottle for college or travel", w: 0.7 },
    { name: "Watercolor Paint & Fine Brush Kit", why: "Thoughtful starter set for creative weekends", w: 0.55 },
    { name: "Botanical Skincare Sheet Mask Combo", why: "Self-care pamper pack without guesswork", w: 0.4 },
    { name: "Soft Plush Teddy or Mini Cushion", why: "Cute keepsake that pairs well with a note", w: 0.5 },
    { name: "Fairy String Lights with Photo Clips", why: "Warm room decor she can set up in minutes", w: 0.35 },
    { name: "Rose Gold Analog Watch / Charm Bracelet", why: "Classic accessory that elevates casual outfits", w: 0.85 },
    { name: "Aesthetic Hardcover Journal & Pen Set", why: "Great for daily journaling or planning", w: 0.45 },
    { name: "Compact Bluetooth Mini Speaker", why: "Portable soundtrack for rooms and hangouts", w: 0.8 },
    { name: "Silk Satin Scrunchies & Hair Clip Set", why: "Stylish, gentle hair accessories gift box", w: 0.32 },
    { name: "Lavender Essential Oil Diffuser", why: "Calming fragrance upgrade for her study table", w: 0.72 },
    { name: "Ceramic Coffee Mug & Warmer Coaster", why: "Warm beverage companion for late nights", w: 0.68 },
    { name: "Mini Crossbody Sling Bag", why: "Chic everyday carry for essentials", w: 0.9 },
    { name: "Hand Cream & Lip Balm Gift Trio", why: "Winter-ready pocket essentials in neat packaging", w: 0.42 },
  ],
  boyfriend: [
    { name: "Leather Minimalist Slim Wallet", why: "Sleek everyday upgrade with clean stitching", w: 0.65 },
    { name: "Wireless Bluetooth Earbuds / Mini Speaker", why: "Great sound for workouts and commutes", w: 0.9 },
    { name: "Matte Insulated Steel Flask", why: "Stays cold or hot through long days", w: 0.6 },
    { name: "Grooming & Beard Care Combo Kit", why: "Practical daily self-care kit", w: 0.7 },
    { name: "Desk Mouse Pad (XL Minimalist)", why: "Clean upgrade for gaming or study setups", w: 0.5 },
    { name: "Classic Analog Wrist Watch", why: "Timeless look suited for casual and formal wear", w: 0.95 },
    { name: "Portable Phone Stand & Cable Organizer", why: "Tames desk clutter cleanly", w: 0.38 },
    { name: "Dark Roast Artisan Coffee Sampler", why: "Bold coffee gift for morning routines", w: 0.55 },
    { name: "Polarized UV Sunglasses", why: "Sharp travel-ready everyday accessory", w: 0.75 },
    { name: "Knitted Winter Beanie & Muffler Set", why: "Warm seasonal staple with clean texture", w: 0.52 },
    { name: "Compact Gym Duffel or Shoe Bag", why: "Handy carry for workouts or weekend trips", w: 0.8 },
    { name: "Stainless Steel Keychain & Multi-Tool", why: "Compact utility gift he will carry daily", w: 0.35 },
    { name: "Hardcover Notebook & Metal Ballpoint Pen", why: "Sharp combo for work or lecture notes", w: 0.45 },
    { name: "Car/Desk Mini Air Freshener Diffuser", why: "Subtle fresh scent upgrade", w: 0.42 },
    { name: "LED Monitor Light Bar / Desk Lamp", why: "Comfortable lighting for late-night sessions", w: 0.88 },
    { name: "Microfiber Gym Towel & Shaker Bottle", why: "Everyday fitness essential combo", w: 0.48 },
    { name: "Casual Cotton Graphic / Solid Hoodie", why: "Cozy winter wardrobe favorite", w: 0.92 },
    { name: "Smartphone Camera Clip Lens Kit", why: "Fun upgrade for mobile photography", w: 0.58 },
  ],
  mom: [
    { name: "Insulated Ceramic Tea Cup & Saucer Set", why: "Elegant upgrade for morning chai time", w: 0.7 },
    { name: "Warm Cashmere-Feel Shawl / Stole", why: "Soft winter comfort with graceful drape", w: 0.82 },
    { name: "Aromatic Scented Candle & Reed Diffuser", why: "Brings calm fragrance to the living room", w: 0.62 },
    { name: "Herbal Green Tea & Wellness Gift Box", why: "Thoughtful, comforting daily brew selection", w: 0.58 },
    { name: "Handcrafted Wooden Spice / Dry Fruit Box", why: "Timeless kitchen & hosting centerpiece", w: 0.75 },
    { name: "Soft Cotton Table Runner & Napkin Set", why: "Refreshes dining decor effortlessly", w: 0.65 },
    { name: "Moisturizing Hand Cream & Spa Kit", why: "Gentle winter skincare treat", w: 0.48 },
    { name: "Indoor Ceramic Planter Pot Set", why: "Adds fresh greenery to balconies or sills", w: 0.55 },
    { name: "Digital Kitchen Timer & Measuring Set", why: "Handy helper for baking and cooking", w: 0.42 },
    { name: "Memory Foam Neck or Lumbar Cushion", why: "Supportive comfort while reading or watching TV", w: 0.85 },
    { name: "Stainless Steel Vacuum Kettle / Flask", why: "Keeps warm water or tea ready anytime", w: 0.78 },
    { name: "Decorative Brass / Ceramic Diya Set", why: "Warm festive touch for home corners", w: 0.52 },
    { name: "Floral Hardcover Recipe & Note Diary", why: "Pretty space to save favorite recipes", w: 0.4 },
    { name: "Lightweight Cotton Tote Bag", why: "Spacious everyday carry for outings", w: 0.6 },
    { name: "Dry Fruits & Honey Gourmet Hamper", why: "Classic wholesome festive gift", w: 0.88 },
    { name: "Satin Sleep Eye Mask & Scrunchie Set", why: "Relaxing bedtime comfort pack", w: 0.36 },
    { name: "Electric Milk Frother / Handheld Whisk", why: "Makes cafe-style coffee at home easily", w: 0.5 },
    { name: "Soft Microfiber Fleece Throw Blanket", why: "Cozy layer for winter evenings", w: 0.9 },
  ],
  dad: [
    { name: "Classic Leather Wallet & Belt Combo", why: "Durable everyday wardrobe essential", w: 0.88 },
    { name: "Stainless Steel Insulated Tea Flask", why: "Keeps chai hot on commutes and walks", w: 0.62 },
    { name: "Digital Tabletop Alarm & Temp Clock", why: "Clear, practical bedside companion", w: 0.58 },
    { name: "Premium Filter Coffee / Assam Tea Box", why: "Rich morning brew upgrade", w: 0.6 },
    { name: "Metal Pen & Hardcover Executive Diary", why: "Clean desk staple for daily planning", w: 0.5 },
    { name: "Compact Car Phone Mount & Charger", why: "Useful road-trip convenience", w: 0.65 },
    { name: "Memory Foam Seat / Back Support Cushion", why: "Comfort boost for long work or drives", w: 0.85 },
    { name: "Pocket Multi-Tool Utility Set", why: "Reliable handy gear for quick fixes", w: 0.55 },
    { name: "Woolen Cap & Warm Gloves Set", why: "Practical comfort for chilly mornings", w: 0.46 },
    { name: "Cordless Grooming Trimmer / Shave Kit", why: "Neat everyday self-care utility", w: 0.92 },
    { name: "Wooden Coaster & Glass Tumbler Set", why: "Refined addition to the dining table", w: 0.52 },
    { name: "Portable LED Torch / Reading Lamp", why: "Dependable bright backup for home or travel", w: 0.48 },
    { name: "Roasted Almonds & Dry Fruit Tin", why: "Healthy classic snack gift", w: 0.72 },
    { name: "Minimalist Analog Desk Watch", why: "Sharp, easy-to-read study table piece", w: 0.82 },
    { name: "Leather Passport & Card Travel Holder", why: "Keeps documents organized on trips", w: 0.68 },
    { name: "Aromatic Sandalwood Incense / Holder", why: "Calm traditional fragrance for evenings", w: 0.35 },
    { name: "Anti-Slip Yoga / Stretching Mat", why: "Supports morning fitness routines", w: 0.78 },
    { name: "Cable & Gadget Travel Organizer Pouch", why: "No more tangled chargers on trips", w: 0.44 },
  ],
  tech: [
    { name: "XL Minimalist Desk Mat", why: "Smooth glide and cleaner workspace look", w: 0.52 },
    { name: "Braided Fast-Charging Cable Trio", why: "Durable backups for phone and laptop", w: 0.38 },
    { name: "Magnetic Cable Organizer Clips", why: "Eliminates messy desk wires fast", w: 0.28 },
    { name: "Aluminum Adjustable Laptop Stand", why: "Improves posture and cooling airflow", w: 0.85 },
    { name: "USB-C Multiport Hub Adapter", why: "Essential port expansion for thin laptops", w: 0.92 },
    { name: "RGB / Warm LED Monitor Light Bar", why: "Reduces eye strain during night coding", w: 0.88 },
    { name: "Compact Bluetooth Wireless Mouse", why: "Quiet portable mouse for travel and desks", w: 0.68 },
    { name: "Laptop Sleeve with Accessory Pocket", why: "Cushioned daily protection for commutes", w: 0.62 },
    { name: "Electronics Travel Organizer Pouch", why: "Keeps chargers, SSDs, and earbuds neat", w: 0.48 },
    { name: "Mini Retro Bluetooth Speaker", why: "Punchy desk audio in a tiny footprint", w: 0.78 },
    { name: "Screen Cleaning Spray & Microfiber Kit", why: "Keeps laptops and phones spotless", w: 0.3 },
    { name: "Foldable Phone & Tablet Desk Stand", why: "Hands-free viewing for calls and tutorials", w: 0.42 },
    { name: "Mechanical Keycap Puller & Switch Set", why: "Fun upgrade for keyboard enthusiasts", w: 0.45 },
    { name: "Programmable Smart LED Strip Lights", why: "Instant cozy ambiance behind monitors", w: 0.6 },
    { name: "10000mAh Slim Power Bank", why: "Reliable backup charge on the go", w: 0.95 },
    { name: "Ergonomic Memory Foam Wrist Rest", why: "Comfortable support for long typing sessions", w: 0.46 },
    { name: "Webcam Privacy Cover & Mic Pop Filter", why: "Simple upgrade for video calls", w: 0.34 },
    { name: "Digital Desk Timer (Pomodoro Cube)", why: "Sharp focus tool for coding sprints", w: 0.56 },
  ],
  music: [
    { name: "Retro Mini Bluetooth Speaker", why: "Portable wireless sound for chill sessions", w: 0.82 },
    { name: "Wired Studio Monitor / IEM Earphones", why: "Crisp detail for serious music listeners", w: 0.88 },
    { name: "Desktop Headphone Display Stand", why: "Keeps over-ear headphones safe and neat", w: 0.52 },
    { name: "Custom Spotify-Style Song Plaque", why: "Personal keepsake of a favorite track", w: 0.55 },
    { name: "Vinyl-Design Ceramic Coaster Set", why: "Nostalgic decor for music lovers", w: 0.36 },
    { name: "Music-Synced LED Ambient Light Bar", why: "Reacts dynamically to beat and volume", w: 0.72 },
    { name: "Guitar Picks Case & Capo Set", why: "Handy essential kit for acoustic players", w: 0.42 },
    { name: "Hardcover Lyrics / Songwriting Notebook", why: "Great for jotting melodies and lines", w: 0.4 },
    { name: "Noise-Isolating Foam Ear Tips Pack", why: "Comfort & bass upgrade for daily listening", w: 0.32 },
    { name: "Hard Shell Earphone Carrying Case", why: "Protects earbuds and cables in bags", w: 0.34 },
    { name: "Acoustic Sound Wall Foam Tiles (Pack)", why: "Cleaner room vibe for home listening", w: 0.75 },
    { name: "Microfiber Record & Gadget Cloth Kit", why: "Gentle cleaning for audio gear", w: 0.28 },
    { name: "Music Note Enamel Mug", why: "Fun daily coffee mug with subtle theme", w: 0.44 },
    { name: "Clip-On Rechargeable Reading/Sheet Light", why: "Handy for evening practice sessions", w: 0.5 },
    { name: "Compact Bluetooth Receiver Adapter", why: "Makes wired speakers wireless easily", w: 0.65 },
    { name: "Minimalist Band / Vinyl Poster Print", why: "Instant wall upgrade for music corners", w: 0.48 },
    { name: "Replacement Ear Cushion Pads", why: "Refreshes older favorite headphones", w: 0.56 },
    { name: "Mini Desk Ukulele / Kalimba Thumb Piano", why: "Relaxing pocket instrument to learn", w: 0.92 },
  ],
  art: [
    { name: "Watercolor Paint & Fine Brush Set", why: "Vibrant starter kit for painting anytime", w: 0.62 },
    { name: "Heavyweight Cold-Press Sketchbook", why: "Thick pages that handle ink and washes", w: 0.48 },
    { name: "Dual-Tip Alcohol Marker Set", why: "Smooth blending for illustrations and notes", w: 0.85 },
    { name: "Fineliner Technical Drawing Pens", why: "Crisp black ink lines for sketching", w: 0.54 },
    { name: "Wooden Tabletop Mini Easel", why: "Compact display or painting stand", w: 0.5 },
    { name: "Acrylic Paint Tube Set with Palette", why: "Rich colors for canvas and craft work", w: 0.72 },
    { name: "Polymer Clay / Air-Dry Clay Craft Kit", why: "Fun hands-on sculpting starter box", w: 0.58 },
    { name: "Origami & Pastel Craft Paper Pack", why: "Creative stress-buster for free evenings", w: 0.35 },
    { name: "Canvas Roll-Up Brush Organizer", why: "Protects brushes cleanly while traveling", w: 0.4 },
    { name: "Modern Calligraphy Dip Pen Set", why: "Classic gift for lettering enthusiasts", w: 0.66 },
    { name: "Pre-Stretched Mini Canvas Pack", why: "Ready-to-paint surfaces for quick art", w: 0.46 },
    { name: "Ceramic Paint Palette Tray", why: "Easy-to-clean mixing surface", w: 0.42 },
    { name: "Charcoal & Graphite Shading Pencils", why: "Complete tonal kit for portrait sketches", w: 0.52 },
    { name: "Washi Tape & Aesthetic Sticker Box", why: "Perfect for journaling and scrapbooking", w: 0.38 },
    { name: "Adjustable Warm Desk Drawing Lamp", why: "Clear illumination for fine detail work", w: 0.88 },
    { name: "Tote Bag Painting DIY Kit", why: "Make wearable art right at home", w: 0.6 },
    { name: "Kneaded Eraser & Blender Stumps Pack", why: "Small pro tools artists always appreciate", w: 0.3 },
    { name: "Framed Minimalist Art Print Poster", why: "Clean inspiration for any studio wall", w: 0.75 },
  ],
  fitness: [
    { name: "Insulated Steel Sports Bottle (1L)", why: "Keeps water cold through intense workouts", w: 0.68 },
    { name: "Resistance Bands Loop Set", why: "Versatile strength gear for home or travel", w: 0.52 },
    { name: "Anti-Slip TPE Yoga / Exercise Mat", why: "Cushioned grip for stretching and core work", w: 0.88 },
    { name: "Quick-Dry Microfiber Gym Towel", why: "Ultra-compact and absorbs fast", w: 0.38 },
    { name: "Weighted Speed Jump Rope", why: "Effective cardio tool that fits anywhere", w: 0.42 },
    { name: "BPA-Free Protein Shaker Bottle", why: "Leak-proof everyday gym staple", w: 0.36 },
    { name: "Foam Roller for Muscle Recovery", why: "Great relief after runs and leg days", w: 0.78 },
    { name: "Sweat-Resistant Gym Gloves", why: "Better grip and palm comfort on lifts", w: 0.5 },
    { name: "Compact Gym Duffel Bag", why: "Dedicated carry for shoes and gear", w: 0.92 },
    { name: "Digital Smart Skipping / Step Counter", why: "Tracks daily activity effortlessly", w: 0.65 },
    { name: "Hand Grip Strengthener (Adjustable)", why: "Simple desk-side forearm trainer", w: 0.34 },
    { name: "Electrolyte Hydration Bottle / Mix Box", why: "Handy recovery boost for long sessions", w: 0.46 },
    { name: "Breathable Running Cap & Arm Sleeve", why: "Sun protection for outdoor cardio", w: 0.44 },
    { name: "Ankle Support & Resistance Straps", why: "Extra stability for training", w: 0.54 },
    { name: "Healthy Roasted Trail Mix & Bar Box", why: "Clean protein-friendly snack pack", w: 0.58 },
    { name: "Waterproof Phone Armband Pouch", why: "Hands-free runs with keys and phone", w: 0.4 },
    { name: "Cork Massage Ball Duo", why: "Targets tight shoulders and feet", w: 0.48 },
    { name: "Breathable Athletic Crew Socks (Pack)", why: "Cushioned comfort runners always need", w: 0.45 },
  ],
  books: [
    { name: "Bestselling Fiction / Self-Growth Book", why: "Timeless pick for cozy winter reading", w: 0.52 },
    { name: "Magnetic Leather Bookmark Set", why: "Stylish placeholders that never fall out", w: 0.32 },
    { name: "Rechargeable Clip-On Book Light", why: "Warm glare-free light for night reading", w: 0.62 },
    { name: "Ceramic Coffee Mug with Lid", why: "Hot drinks stay warm chapter after chapter", w: 0.6 },
    { name: "Minimalist Metal Bookends Pair", why: "Keeps shelves crisp and organized", w: 0.7 },
    { name: "Hardcover Reading Journal & Log", why: "Track quotes, ratings, and yearly reads", w: 0.48 },
    { name: "Canvas Book Tote Bag", why: "Sturdy carry for library runs and cafes", w: 0.54 },
    { name: "Cozy Knitted Throw Blanket", why: "Essential companion for reading corners", w: 0.9 },
    { name: "Scented Library / Cedarwood Candle", why: "Creates an instant calm reading mood", w: 0.58 },
    { name: "Adjustable Wooden Book Stand", why: "Hands-free comfort for thick hardcovers", w: 0.8 },
    { name: "Fine-Tip Pastel Highlighter Set", why: "Gentle annotation without page bleed", w: 0.38 },
    { name: "Assorted Herbal Tea Sampler Box", why: "Relaxing cup paired with late-night chapters", w: 0.5 },
    { name: "Sticky Tabs & Annotation Flag Pack", why: "Clean way to mark favorite passages", w: 0.28 },
    { name: "Pocket Brass Pen & Mini Notebook", why: "Capture quotes anywhere on the go", w: 0.45 },
    { name: "Decorative Wooden Desk Organizer", why: "Tidy spot for pens, glasses, and books", w: 0.68 },
    { name: "Protective Zippered Book Sleeve", why: "Prevents bent corners inside backpacks", w: 0.55 },
    { name: "Framed Literary Quote Desk Print", why: "Minimal accent for a study nook", w: 0.46 },
    { name: "Microfiber Reading Glasses Case", why: "Safe scratch-free storage for specs", w: 0.34 },
  ],
  coffee: [
    { name: "French Press Coffee Maker (600ml)", why: "Rich cafe-style brews right at home", w: 0.85 },
    { name: "Single-Origin Ground Coffee Sampler", why: "Freshly roasted beans for curious palates", w: 0.68 },
    { name: "Handheld Electric Milk Frother", why: "Creamy lattes and foam in seconds", w: 0.48 },
    { name: "Insulated Double-Wall Coffee Tumbler", why: "Spill-resistant travel mug for hot sips", w: 0.72 },
    { name: "Ceramic Pour-Over Dripper + Filters", why: "Clean ritual gift for coffee nerds", w: 0.78 },
    { name: "Artisan Dark Chocolate Pairing Box", why: "Classic pairing with espresso or mocha", w: 0.56 },
    { name: "Manual Stainless Coffee Grinder", why: "Fresh grind control for travel or home", w: 0.92 },
    { name: "Double-Wall Clear Glass Mug Duo", why: "Shows off layered lattes and iced coffee", w: 0.62 },
    { name: "Wooden Coffee Coaster & Spoon Set", why: "Minimal tactile upgrade to mug setups", w: 0.4 },
    { name: "Airtight Coffee Bean Storage Canister", why: "Locks in roast aroma much longer", w: 0.74 },
    { name: "Cold Brew Pitcher Infuser Bottle", why: "Effortless smooth cold brew overnight", w: 0.8 },
    { name: "Assorted Flavored Syrup Mini Pack", why: "Fun vanilla/hazelnut cafe twists", w: 0.54 },
    { name: "Minimalist Ceramic Espresso Cups", why: "Sharp small-batch gift set", w: 0.58 },
    { name: "Stainless Measuring Scoop with Bag Clip", why: "Simple daily tool every drinker uses", w: 0.3 },
    { name: "Assam & Masala Chai Loose-Leaf Tin", why: "Warm winter staple for tea fans too", w: 0.52 },
    { name: "Cinnamon & Cocoa Dusting Shaker", why: "Instant cafe finish on foam", w: 0.36 },
    { name: "Coffee-Themed Canvas Wall Art", why: "Cozy kitchen or desk corner accent", w: 0.46 },
    { name: "Electric Cup Warmer Pad", why: "Keeps coffee warm through long calls", w: 0.66 },
  ],
  friend: [
    { name: "Insulated Travel Coffee Tumbler", why: "Practical daily carry for college or office", w: 0.65 },
    { name: "Compact Retro Bluetooth Speaker", why: "Instant soundtrack for hostel hangouts", w: 0.86 },
    { name: "Funny / Minimalist Ceramic Mug", why: "Easy everyday Secret Santa crowd-pleaser", w: 0.42 },
    { name: "Artisan Chocolate & Coffee Gift Box", why: "Safe delicious treat anyone loves", w: 0.6 },
    { name: "Card / Party Board Game", why: "Guarantees laughs on game nights", w: 0.7 },
    { name: "Fairy String Lights with Clips", why: "Warm instant room upgrade", w: 0.36 },
    { name: "Minimalist XL Desk Mouse Pad", why: "Useful upgrade for laptops and setups", w: 0.52 },
    { name: "Scented Soy Candle (Vanilla / Pine)", why: "Cozy winter vibe without going overboard", w: 0.48 },
    { name: "Soft Fleece Winter Throw Blanket", why: "Comfort favorite for movie nights", w: 0.88 },
    { name: "Hardcover Undated Daily Planner", why: "Fresh start companion for the new year", w: 0.46 },
    { name: "Electronics Cable Organizer Pouch", why: "Handy for trips and daily backpacks", w: 0.45 },
    { name: "Portable Phone Stand & Cleaning Kit", why: "Clever budget-friendly desk helper", w: 0.34 },
    { name: "Winter Beanie & Wool Socks Duo", why: "Warm seasonal bundle for December", w: 0.44 },
    { name: "Mini Succulent Desk Planter", why: "Low-maintenance pop of green", w: 0.4 },
    { name: "Gourmet Snack & Dry Fruit Tin", why: "Shareable study-night fuel", w: 0.72 },
    { name: "Stainless Steel Bottle (750ml)", why: "Durable eco-friendly everyday staple", w: 0.62 },
    { name: "Satin Eye Mask & Relaxing Balm Set", why: "Great for late-night exam/work recovery", w: 0.38 },
    { name: "Metal Pen & Sleek Sticky Note Cube", why: "Clean minimalist desk addition", w: 0.32 },
  ],
};

const TOPIC_KEYWORDS = [
  { key: "girlfriend", label: "Girlfriend", words: ["girlfriend", "gf", "wife", "fiancee", "fiancée", "her", "partner"] },
  { key: "boyfriend", label: "Boyfriend", words: ["boyfriend", "bf", "husband", "him"] },
  { key: "mom", label: "Mom", words: ["mom", "mother", "mummy", "maa"] },
  { key: "dad", label: "Dad", words: ["dad", "father", "papa"] },
  { key: "tech", label: "Tech & Gadgets", words: ["tech", "gadget", "coding", "coder", "developer", "laptop", "gaming", "gamer", "pc", "keyboard"] },
  { key: "music", label: "Music", words: ["music", "song", "guitar", "audio", "headphone", "speaker", "vinyl", "singer"] },
  { key: "art", label: "Art & Craft", words: ["art", "paint", "painting", "draw", "drawing", "sketch", "craft", "creative", "artist"] },
  { key: "fitness", label: "Fitness & Gym", words: ["fitness", "gym", "workout", "run", "running", "yoga", "sports", "athlete"] },
  { key: "books", label: "Books & Reading", words: ["book", "books", "read", "reading", "novel", "study", "student"] },
  { key: "coffee", label: "Coffee & Tea", words: ["coffee", "tea", "chai", "cafe", "espresso", "matcha"] },
  { key: "friend", label: "Friend / Squad", words: ["friend", "bestie", "buddy", "roommate", "hostel", "colleague", "office", "team", "sister", "brother", "bro", "sis"] },
];

function parseBudget(text, fallback) {
  if (!text) return fallback;
  const clean = text.toLowerCase().replace(/,/g, "");
  const kMatch = clean.match(/\b(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch) return Math.max(100, Math.round(parseFloat(kMatch[1]) * 1000));
  const numMatches = [...clean.matchAll(/(?:₹|rs\.?|inr|under|below|upto|up to|budget|<=)?\s*(\d{3,6})\b/g)];
  if (numMatches.length) {
    const val = parseInt(numMatches[0][1], 10);
    if (val >= 100 && val <= 200000) return val;
  }
  return fallback;
}

function detectTopics(text) {
  const lower = (text || "").toLowerCase();
  const hits = [];
  for (const t of TOPIC_KEYWORDS) {
    if (t.words.some((w) => new RegExp(`\\b${w}\\b`, "i").test(lower))) {
      hits.push(t);
    }
  }
  return hits;
}

function shuffleWithSeed(list, seed) {
  const arr = [...list];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatRange(budget, weight) {
  const safeBudget = Math.max(150, Number(budget) || 1000);
  const center = Math.max(100, Math.round((safeBudget * Math.min(0.96, Math.max(0.25, weight))) / 10) * 10);
  const low = Math.max(99, Math.round((center * 0.78) / 10) * 10);
  const high = Math.min(safeBudget, Math.max(low + 50, Math.round((center * 1.12) / 10) * 10));
  return {
    label: `₹${low.toLocaleString("en-IN")} – ₹${high.toLocaleString("en-IN")}`,
    sortLow: low,
  };
}

function buildRecommendations({ query, budget, receiverName, occasion, dislikes, seed }) {
  const hits = detectTopics(`${query} ${receiverName}`);
  const isRandom = /\brandom\b|\bsurprise\b|\bany\b/i.test(query) || hits.length === 0;
  let pool = [];

  if (isRandom && hits.length === 0) {
    // Combine varied picks across all catalogs for random amount / open queries
    const allItems = Object.entries(TOPIC_CATALOG).flatMap(([topic, items]) =>
      items.map((item) => ({ ...item, topic }))
    );
    pool = shuffleWithSeed(allItems, seed);
  } else {
    // Prioritize matched topics strictly, deduplicate by name
    const seen = new Set();
    const matched = [];
    for (const h of hits) {
      for (const item of TOPIC_CATALOG[h.key] || []) {
        if (!seen.has(item.name)) {
          seen.add(item.name);
          matched.push({ ...item, topic: h.key });
        }
      }
    }
    pool = hits.length > 1 ? shuffleWithSeed(matched, seed) : matched;
  }

  // Filter dislikes
  const dislikeWords = (dislikes || "")
    .toLowerCase()
    .split(/[,;/]+/)
    .map((x) => x.trim())
    .filter(Boolean);

  if (dislikeWords.length) {
    pool = pool.filter((item) => {
      const hay = `${item.name} ${item.why}`.toLowerCase();
      return !dislikeWords.some((d) => hay.includes(d));
    });
  }

  const finalItems = pool.slice(0, 18).map((item, idx) => {
    const est = formatRange(budget, item.w);
    return {
      rank: idx + 1,
      name: item.name,
      why: item.why,
      budgetRange: est.label,
      sortLow: est.sortLow,
      amazonUrl: `https://www.amazon.in/s?k=${encodeURIComponent(item.name)}`,
    };
  });

  const topicLabel = hits.length ? hits.map((h) => h.label).join(" + ") : "Surprise Mix";
  const bestOverall = finalItems[0] || null;
  const bestBudget = [...finalItems].sort((a, b) => a.sortLow - b.sortLow)[0] || null;
  const bestPersonalized = finalItems[2] || finalItems[1] || finalItems[0] || null;

  const CARD_QUOTES = {
  girlfriend: "Some gifts fade with time, but the thought behind them stays forever — may this little surprise remind you how deeply you're appreciated every single day.",
  boyfriend: "Here's to the laughter, the quiet moments, and every adventure ahead — hope this gift brings a well-deserved smile to your day.",
  mom: "No gift could ever match the warmth and love you give so effortlessly, yet I hope this small gesture brings a bright smile to your heart.",
  dad: "For your quiet strength, endless guidance, and unwavering care — thank you for always being our steady anchor.",
  tech: "Built for curiosity and late-night breakthroughs — may this spark your next great idea and make every day run a little smoother.",
  music: "Where words pause, music speaks — wishing you melodies that lift your spirit and moments worth putting on repeat.",
  art: "May your days stay full of bold colors, fresh inspiration, and the quiet joy of creating something uniquely yours.",
  fitness: "Every small step counts, every effort builds strength — keep chasing your goals with the same unstoppable energy.",
  books: "May every page open a new world, spark quiet wonder, and bring cozy warmth to your favorite corner.",
  coffee: "May your mornings stay warm, your brew stay rich, and every pause in your day feel like a little comfort.",
  friend: "Good company makes ordinary days unforgettable — thankful for every laugh, late talk, and shared memory along the way.",
};
const primaryTopic = hits[0]?.key || "friend";
const cardMessage = CARD_QUOTES[primaryTopic] || "A thoughtful gift is just a small way of saying you matter — wishing you warmth, joy, and bright moments ahead.";

  return {
    topicLabel,
    isRandom: hits.length === 0,
    items: finalItems,
    bestOverall,
    bestBudget,
    bestPersonalized,
    cardMessage,
  };
}

export default function GiftAssistant({ initialBudget = 1000, initialReceiver = "Friend", initialOccasion = "Secret Santa" } = {}) {
  const [receiver, setReceiver] = useState(initialReceiver);
  const [occasion, setOccasion] = useState(initialOccasion);
  const [budget, setBudget] = useState(Number(initialBudget) || 1000);
  const [dislikes, setDislikes] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [input, setInput] = useState("");
  const [seed, setSeed] = useState(42);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Share who you're celebrating, what they love, and your budget — I'll curate thoughtful gift ideas paired with a heartfelt card note.",
    },
  ]);
  const [latestResult, setLatestResult] = useState(null);

  const quickChips = useMemo(
    () => [
      "1000 for gf",
      "1500 tech gadgets",
      "800 for mom",
      "2000 for boyfriend",
      "1200 random surprise",
    ],
    []
  );

  const runQuery = (rawText) => {
    const q = (rawText ?? input).trim();
    if (!q) return;

    const parsedBudget = parseBudget(q, budget);
    const hits = detectTopics(q);
    const nextSeed = seed + Date.now() % 97 + 13;
    const nextReceiver = hits.length ? hits.map((h) => h.label).join(" + ") : receiver;

    setBudget(parsedBudget);
    setReceiver(nextReceiver);
    setSeed(nextSeed);

    const res = buildRecommendations({
      query: q,
      budget: parsedBudget,
      receiverName: nextReceiver,
      occasion,
      dislikes,
      seed: nextSeed,
    });

    setLatestResult({ ...res, budget: parsedBudget });
    setMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      {
        role: "assistant",
        text: `Analyzed preferences for ${res.topicLabel} (${occasion}, budget ≤ ₹${parsedBudget.toLocaleString("en-IN")}). Showing ${res.items.length} ranked picks below!`,
      },
    ]);
    setInput("");
  };

  const handleReset = () => {
    setLatestResult(null);
    setInput("");
    setMessages([
      {
        role: "assistant",
        text: "Ready for a fresh pick. Tell me who this gift is for, their interests, and your budget — let's find something truly memorable.",
      },
    ]);
  };

  return (
    <div style={{ display: "grid", gap: "16px", paddingBottom: "24px" }}>
      {/* Header Row */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
        <div>
          <div className="pill-badge" style={{ marginBottom: "8px" }}>
            {"\u2728"} Ranked AI Gift Agent
          </div>
          <h1 style={{ margin: 0, fontSize: "clamp(1.4rem, 3vw, 2rem)", lineHeight: 1.2 }}>
            Personalized <span style={{ color: "#f6c95e" }}>Gift Ranking</span> for Anyone
          </h1>
          <p className="panel-sub" style={{ marginTop: "6px", marginBottom: 0 }}>
            Matches your exact ₹ budget &amp; topic — returns up to 18 ranked picks, top highlights, and a card message.
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowDetails((s) => !s)}>
            Receiver Details
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
            New Chat
          </button>
        </div>
      </div>

      {/* Status Pills */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <span className="pill-badge">For: {receiver}</span>
        <span className="pill-badge">{occasion}</span>
        <span className="pill-badge" style={{ borderColor: "rgba(246,201,94,0.5)", color: "#f6c95e" }}>
          Budget ≤ ₹{Number(budget).toLocaleString("en-IN")}
        </span>
      </div>

      {/* Receiver Details Drawer */}
      {showDetails && (
        <div
          className="emerald-card"
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}
        >
          <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
            <span>Recipient / Topic</span>
            <input
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              placeholder="e.g. Girlfriend, Mom, Tech"
              style={{ width: "100%", padding: "9px 12px", borderRadius: "10px" }}
            />
          </label>
          <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
            <span>Budget (₹)</span>
            <input
              type="number"
              min="100"
              step="50"
              value={budget}
              onChange={(e) => setBudget(Math.max(100, Number(e.target.value) || 100))}
              style={{ width: "100%", padding: "9px 12px", borderRadius: "10px" }}
            />
          </label>
          <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
            <span>Occasion</span>
            <input
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="Secret Santa, Birthday..."
              style={{ width: "100%", padding: "9px 12px", borderRadius: "10px" }}
            />
          </label>
          <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
            <span>Dislikes (comma-separated)</span>
            <input
              value={dislikes}
              onChange={(e) => setDislikes(e.target.value)}
              placeholder="e.g. candle, chocolate"
              style={{ width: "100%", padding: "9px 12px", borderRadius: "10px" }}
            />
          </label>
        </div>
      )}

      {/* Chat Messages */}
      <div style={{ display: "grid", gap: "10px" }}>
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              justifySelf: m.role === "user" ? "end" : "start",
              maxWidth: m.role === "user" ? "82%" : "100%",
              padding: "12px 16px",
              borderRadius: "16px",
              background: m.role === "user" ? "rgba(246, 201, 94, 0.16)" : "rgba(15, 44, 34, 0.72)",
              border: m.role === "user" ? "1px solid rgba(246, 201, 94, 0.4)" : "1px solid rgba(255, 255, 255, 0.12)",
              fontSize: "0.92rem",
              lineHeight: 1.5,
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      {/* Tasteful Tagline */}
      <div
        style={{
          padding: "10px 14px",
          borderRadius: "12px",
          borderLeft: "3px solid #f6c95e",
          background: "rgba(246, 201, 94, 0.08)",
          color: "#e6efe9",
          fontSize: "0.88rem",
          fontStyle: "italic",
        }}
      >
        “The best gifts aren’t measured by their price tag — they’re remembered for the feeling they carry.”
      </div>

      {/* Ranked Table */}
      {latestResult && (
        <div className="emerald-card" style={{ padding: "14px", overflowX: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
            <strong style={{ color: "#f6c95e" }}>
              AI Gift Ranker ({latestResult.topicLabel}) — {latestResult.items.length} Options ≤ ₹{latestResult.budget.toLocaleString("en-IN")}
            </strong>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => runQuery(`${latestResult.budget} random`)}
            >
              Shuffle Random Gifts
            </button>
          </div>

          <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "560px", fontSize: "0.88rem" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid rgba(246,201,94,0.28)", color: "#f6c95e" }}>
                  <th style={{ padding: "10px 8px" }}>#</th>
                  <th style={{ padding: "10px 8px" }}>Recommendation</th>
                  <th style={{ padding: "10px 8px" }}>Est. Range</th>
                  <th style={{ padding: "10px 8px" }}>Why</th>
                  <th style={{ padding: "10px 8px" }}>Link</th>
                </tr>
              </thead>
              <tbody>
                {latestResult.items.map((item) => (
                  <tr key={item.rank} style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                    <td style={{ padding: "10px 8px", color: "#f6c95e", fontWeight: 700 }}>#{item.rank}</td>
                    <td style={{ padding: "10px 8px", fontWeight: 600 }}>{item.name}</td>
                    <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: "rgba(246,201,94,0.16)",
                          color: "#f6c95e",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                        }}
                      >
                        {item.budgetRange}
                      </span>
                    </td>
                    <td style={{ padding: "10px 8px", color: "#cfe0d9" }}>{item.why}</td>
                    <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                      <a className="idea-link" href={item.amazonUrl} target="_blank" rel="noreferrer">
                        Amazon.in {"\u2197"}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Highlights */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", marginTop: "14px" }}>
            {latestResult.bestOverall && (
              <div style={{ padding: "10px 12px", borderRadius: "12px", background: "rgba(8,24,19,0.55)" }}>
                <div style={{ fontSize: "0.75rem", color: "#f6c95e", fontWeight: 700 }}>BEST OVERALL</div>
                <div style={{ fontWeight: 600, marginTop: "3px" }}>{latestResult.bestOverall.name}</div>
              </div>
            )}
            {latestResult.bestBudget && (
              <div style={{ padding: "10px 12px", borderRadius: "12px", background: "rgba(8,24,19,0.55)" }}>
                <div style={{ fontSize: "0.75rem", color: "#f6c95e", fontWeight: 700 }}>BEST BUDGET PICK</div>
                <div style={{ fontWeight: 600, marginTop: "3px" }}>{latestResult.bestBudget.name}</div>
              </div>
            )}
            {latestResult.bestPersonalized && (
              <div style={{ padding: "10px 12px", borderRadius: "12px", background: "rgba(8,24,19,0.55)" }}>
                <div style={{ fontSize: "0.75rem", color: "#f6c95e", fontWeight: 700 }}>MOST PERSONALIZED</div>
                <div style={{ fontWeight: 600, marginTop: "3px" }}>{latestResult.bestPersonalized.name}</div>
              </div>
            )}
          </div>

          <div
            style={{
              marginTop: "16px",
              padding: "14px 16px",
              borderRadius: "14px",
              border: "1px solid rgba(246, 201, 94, 0.38)",
              background: "linear-gradient(135deg, rgba(246, 201, 94, 0.12), rgba(8, 24, 19, 0.65))",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
              <span style={{ fontSize: "0.76rem", color: "#f6c95e", fontWeight: 700, letterSpacing: "0.06em" }}>
                CARD MESSAGE
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigator.clipboard?.writeText(latestResult.cardMessage)}
                style={{ padding: "4px 10px", fontSize: "0.76rem" }}
              >
                Copy Quote
              </button>
            </div>
            <p style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.55, fontStyle: "italic", color: "#f4f7f5" }}>
              “{latestResult.cardMessage}”
            </p>
          </div>
          <p style={{ fontSize: "0.76rem", color: "var(--muted)", margin: 0 }}>
            Prices are <strong>estimated ranges only</strong> — always verify live prices on Amazon.in.
          </p>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runQuery(input);
        }}
        style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe who you are gifting, what they love, and your budget..."
          style={{
            flex: "1 1 220px",
            minWidth: 0,
            padding: "12px 14px",
            borderRadius: "999px",
            border: "1px solid rgba(246, 201, 94, 0.35)",
            background: "rgba(8, 24, 19, 0.8)",
            color: "#f4f7f5",
          }}
        />
        <button type="submit" className="btn btn-gold">
          Get 18 Picks
        </button>
      </form>
    </div>
  );
}