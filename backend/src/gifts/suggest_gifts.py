import json
import logging
import os
import re
from datetime import datetime, timezone
import boto3
from common.auth import get_user_id
from common.database import get_table
from common.response import response

logger = logging.getLogger(__name__)

BEDROCK_MODEL_ID = os.environ.get("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")

try:
    from strands import Agent
    STRANDS_AVAILABLE = True
except ImportError:
    STRANDS_AVAILABLE = False

SYSTEM_PROMPT = (
    "You are an expert Indian Secret Santa & Gift Advisor AI. "
    "Analyze the receiver's interests, optional age range, hobbies, dislikes, wishlist, "
    "relationship, occasion, and budget in INR. Rank gifts specifically for this person — "
    "never give generic random lists. Exclude anything matching dislikes. "
    "Return ONLY valid JSON with this exact schema:\n"
    "{\n"
    '  "ranked_recommendations": [\n'
    '    {"rank": 1, "title": "Specific product", "price": 650, "why": "Short reason", "score": 96, "query": "amazon search query"}\n'
    "  ],\n"
    '  "best_overall": {"title": "...", "price": 650, "why": "..."},\n'
    '  "best_budget": {"title": "...", "price": 350, "why": "..."},\n'
    '  "most_personalized": {"title": "...", "price": 750, "why": "..."},\n'
    '  "gift_combination": {"title": "...", "total_price": 800, "items": ["item 1", "item 2"], "why": "..."},\n'
    '  "gift_message": "Short warm festive card note"\n'
    "}\n"
    "Keep every single price and gift_combination.total_price strictly <= budget_inr."
)

GIFT_CATALOG = [
    {"title": "Minimalist Metal Desk Organizer", "price": 350, "tags": ["tech", "coding", "study", "desk", "books"], "relations": ["friend", "brother", "boyfriend", "dad", "relative"], "why": "Keeps coding and study setup neat every day"},
    {"title": "Magnetic Cable Organizer + Braided USB-C Cable", "price": 399, "tags": ["tech", "coding", "gaming", "gadgets"], "relations": ["friend", "brother", "boyfriend"], "why": "Solves messy desk wires for tech lovers"},
    {"title": "Wireless Mouse (Silent Click, Ergonomic)", "price": 749, "tags": ["tech", "coding", "gaming", "laptop"], "relations": ["friend", "brother", "boyfriend", "dad"], "why": "Practical upgrade for tech & coding enthusiasts"},
    {"title": "Foldable Aluminum Phone & Tablet Stand", "price": 399, "tags": ["tech", "study", "travel", "music"], "relations": ["friend", "dad", "brother", "boyfriend", "relative"], "why": "Handy for video calls, lectures, and desk setups"},
    {"title": "RGB LED Strip Lights for Desk / Room", "price": 499, "tags": ["tech", "gaming", "creative", "decor"], "relations": ["brother", "boyfriend", "friend", "sister"], "why": "Trending cozy glow for gaming and study desks"},
    {"title": "Bestselling Paperback Book Bundle (2 Books)", "price": 650, "tags": ["books", "reading", "novel", "study"], "relations": ["friend", "sister", "girlfriend", "mom", "dad"], "why": "Curated duo tailored for avid readers"},
    {"title": "Rechargeable Clip-On Warm Book Light", "price": 399, "tags": ["books", "reading", "study"], "relations": ["friend", "sister", "dad", "mom"], "why": "Ideal for late-night reading without disturbing others"},
    {"title": "Hardcover Dotted Journal + Pastel Brush Pens", "price": 349, "tags": ["books", "creative", "art", "writing", "sketch"], "relations": ["sister", "girlfriend", "friend"], "why": "Great for journaling, sketching, and aesthetic notes"},
    {"title": "Watercolor Paint & Fine Brush Starter Kit", "price": 499, "tags": ["creative", "art", "painting", "sketch", "diy"], "relations": ["sister", "girlfriend", "friend", "relative"], "why": "Complete starter kit for creative artists"},
    {"title": "Loop Resistance Bands Set (5 Levels)", "price": 349, "tags": ["fitness", "gym", "workout", "yoga", "sports"], "relations": ["friend", "brother", "sister", "girlfriend", "boyfriend"], "why": "Portable gym & hostel workout essential"},
    {"title": "Spotify Custom Song Acrylic Plaque (Scannable Code)", "price": 399, "tags": ["music", "song", "songs", "aesthetic", "personalized"], "relations": ["girlfriend", "boyfriend", "friend", "sister"], "why": "Trending personalized song plaque — scan to play their favorite track"},
    {"title": "Hard-Shell Earbuds & Cable Organizer Pouch", "price": 299, "tags": ["music", "song", "tech", "travel"], "relations": ["friend", "brother", "boyfriend", "girlfriend", "sister"], "why": "Keeps earphones and cables safe and tangle-free"},
    {"title": "Aesthetic Vinyl / Retro Music Wall Poster Set", "price": 349, "tags": ["music", "song", "creative", "decor"], "relations": ["friend", "brother", "sister", "girlfriend", "boyfriend"], "why": "Cool room decor vibe for true music lovers"},
    {"title": "Pocket Mini Bluetooth Speaker (Retro Wireless)", "price": 499, "tags": ["music", "song", "songs", "tech"], "relations": ["friend", "girlfriend", "boyfriend", "brother", "sister"], "why": "Compact wireless speaker for songs anywhere under ₹500"},
    {"title": "Wired Bass In-Ear Earphones (with Mic)", "price": 449, "tags": ["music", "song", "songs", "tech"], "relations": ["friend", "brother", "boyfriend", "girlfriend", "sister"], "why": "Crisp everyday sound for playlists & calls"},
    {"title": "Wireless Bluetooth Earbuds / Neckband", "price": 899, "tags": ["music", "song", "songs", "tech", "fitness"], "relations": ["friend", "brother", "boyfriend", "girlfriend", "sister"], "why": "Great wireless upgrade for non-stop music lovers"},
    {"title": "Mini 8-Key Kalimba Thumb Piano", "price": 799, "tags": ["music", "creative"], "relations": ["girlfriend", "friend", "sister", "boyfriend"], "why": "Unique soothing mini instrument anyone can play"},
    {"title": "Leakproof Steel Gym Shaker / Sipper (700ml)", "price": 449, "tags": ["fitness", "gym", "workout", "sports"], "relations": ["friend", "brother", "boyfriend", "sister", "girlfriend"], "why": "Daily workout hydration gear with sleek matte finish"},
    {"title": "Speed Jump Rope + Microfiber Gym Towel", "price": 499, "tags": ["fitness", "gym", "cardio", "sports", "running"], "relations": ["friend", "brother", "boyfriend"], "why": "Smart cardio combo for active fitness lovers"},
    {"title": "Anti-Slip Yoga & Workout Mat (6mm)", "price": 799, "tags": ["fitness", "yoga", "workout", "health"], "relations": ["girlfriend", "mom", "sister", "friend", "dad"], "why": "Cushioned mat for stretching and home workouts"},
    {"title": "Minimalist Heart / Initial Pendant Necklace", "price": 499, "tags": ["jewelry", "aesthetic", "fashion", "cute"], "relations": ["girlfriend", "sister"], "why": "Trending dainty jewelry that feels extra personal"},
    {"title": "Scented Soy Candle + Fairy Lights Gift Hamper", "price": 649, "tags": ["candles", "decor", "aesthetic", "skincare", "cozy"], "relations": ["girlfriend", "sister", "mom", "friend", "relative"], "why": "Warm viral hamper for cozy room aesthetics"},
    {"title": "Lip Gloss, Hand Cream & Satin Scrunchie Box", "price": 549, "tags": ["skincare", "beauty", "selfcare", "aesthetic", "cute"], "relations": ["girlfriend", "sister", "friend"], "why": "Thoughtful everyday self-care combo"},
    {"title": "Pastel Hair Claw Clips & Scrunchie Gift Box", "price": 349, "tags": ["jewelry", "fashion", "cute", "aesthetic"], "relations": ["sister", "girlfriend", "friend"], "why": "Popular budget-friendly accessory box"},
    {"title": "Minimalist Leather Wallet & Keychain Gift Box", "price": 599, "tags": ["fashion", "classic", "travel", "utility"], "relations": ["boyfriend", "dad", "brother"], "why": "Everyday classic packed ready to gift"},
    {"title": "Insulated Thermal Steel Coffee / Chai Mug", "price": 399, "tags": ["coffee", "chai", "tea", "foodie", "winter", "cozy"], "relations": ["friend", "mom", "dad", "boyfriend", "girlfriend", "relative"], "why": "Keeps chai/coffee hot through winter sessions"},
    {"title": "Handcrafted Ceramic Chai Kulhads (Set of 2)", "price": 320, "tags": ["chai", "tea", "foodie", "artisan", "cozy"], "relations": ["mom", "relative", "friend"], "why": "Festive Indian artisan pick inside any budget"},
    {"title": "Artisan Coffee & Dark Chocolate Gift Box", "price": 499, "tags": ["coffee", "chocolate", "foodie", "snack", "sweet"], "relations": ["friend", "mom", "dad", "relative", "girlfriend"], "why": "Crowd-pleasing gourmet festive box"},
    {"title": "Handcrafted Ceramic Tea & Coffee Cup Set", "price": 699, "tags": ["tea", "coffee", "chai", "home", "kitchen"], "relations": ["mom", "relative"], "why": "Classy upgrade for morning tea and hosting"},
    {"title": "Aromatherapy Diffuser + Lavender Oil Set", "price": 599, "tags": ["wellness", "skincare", "decor", "relax", "cozy"], "relations": ["mom", "relative", "girlfriend"], "why": "Relaxing home spa gift that feels premium"},
    {"title": "Trending Card Game (UNO Flip / Monopoly Deal)", "price": 349, "tags": ["games", "fun", "party", "travel", "music"], "relations": ["friend", "brother", "sister", "relative"], "why": "Guaranteed laughs on hangouts and trips"},
    {"title": "Compact Portable Mini Bluetooth Speaker", "price": 749, "tags": ["music", "song", "songs", "audio", "tech"], "relations": ["friend", "brother", "boyfriend"], "why": "Punchy speaker for playlists and hostel hangouts"},
    {"title": "Assorted Dry Fruits & Chocolate Festive Box", "price": 699, "tags": ["foodie", "sweet", "festive", "family"], "relations": ["relative", "mom", "dad"], "why": "Premium safe favorite loved by every age group"},
]


def _normalize_list(value):
    if isinstance(value, list):
        return [str(v).strip() for v in value if str(v).strip()]
    if isinstance(value, str):
        return [v.strip() for v in value.split(",") if v.strip()]
    return []


def _extract_json(raw_text):
    if not raw_text:
        return None
    fenced = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", raw_text, re.DOTALL)
    candidate = fenced.group(1) if fenced else raw_text
    if not fenced:
        start = candidate.find("{")
        end = candidate.rfind("}")
        if start == -1 or end <= start:
            return None
        candidate = candidate[start : end + 1]
    try:
        parsed = json.loads(candidate)
        return parsed if isinstance(parsed, dict) and parsed.get("ranked_recommendations") else None
    except json.JSONDecodeError:
        return None


def _load_match_preferences_from_db(table, group_id, user_id):
    """Privacy-safe: only loads preferences for the caller's own assigned match."""
    match = table.get_item(Key={"PK": f"GROUP#{group_id}", "SK": f"MATCH#{user_id}"}).get("Item")
    if not match:
        return None
    receiver_id = match.get("receiver_id")
    if not receiver_id:
        return None
    receiver = table.get_item(Key={"PK": f"GROUP#{group_id}", "SK": f"MEMBER#{receiver_id}"}).get("Item") or {}
    return {
        "receiver_name": match.get("receiver_name", "your match"),
        "interests": receiver.get("interests", []),
        "wishlist_note": receiver.get("wishlist_note", ""),
        "wishlist": receiver.get("wishlist") or {},
    }


def _cache_recommendations(table, group_id, user_id, engine, payload):
    try:
        table.put_item(
            Item={
                "PK": f"GROUP#{group_id}",
                "SK": f"AI_REC#{user_id}",
                "engine": engine,
                "best_overall": payload.get("best_overall", {}).get("title", ""),
                "best_budget": payload.get("best_budget", {}).get("title", ""),
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        )
    except Exception:
        logger.warning("Could not cache AI recommendations in DynamoDB", exc_info=True)


def _rank_fallback(profile):
    budget = profile["budget_inr"]
    rel = (profile["relationship"] or "").lower()
    occasion = profile["occasion"] or "Secret Santa"
    age_range = profile["age_range"]
    wishlist = profile["wishlist"] or {}
    disliked = [
        w.lower()
        for w in (
            _normalize_list(profile["dislikes"])
            + _normalize_list(wishlist.get("dislikes"))
            + _normalize_list(wishlist.get("alreadyOwned"))
        )
        if len(w) > 2
    ]

    signal_tokens = " ".join(
        [
            profile["prompt"],
            rel,
            " ".join(profile["interests"]),
            " ".join(profile["hobbies"]),
            str(wishlist.get("likes", "")),
            str(wishlist.get("hobbies", "")),
            " ".join(p.get("title", "") for p in (wishlist.get("products") or []) if isinstance(p, dict)),
        ]
    ).lower()

    scored = []
    for item in GIFT_CATALOG:
        haystack = f"{item['title']} {item['why']} {' '.join(item['tags'])}".lower()
        if any(bad in haystack for bad in disliked):
            continue
        if item["price"] > budget:
            continue

        score = 60
        matched_tags = []
        for tag in item["tags"]:
            if re.search(rf"\b{re.escape(tag)}\b", signal_tokens):
                score += 10
                matched_tags.append(tag)
        if rel and rel in item["relations"]:
            score += 12
        if age_range and any(k in age_range.lower() for k in ("18", "19", "20", "21", "22", "college", "teen")):
            if any(t in item["tags"] for t in ("tech", "coding", "cute", "aesthetic", "fitness", "games")):
                score += 5
        score = min(99, score)
        why = item["why"]
        if matched_tags:
            why = f"Matches {', '.join(matched_tags[:2])} — {item['why'].lower()}"
        scored.append({**item, "score": score, "why": why})

    # If budget is super tight, still provide adjusted top items
    if not scored:
        cheapest = sorted(GIFT_CATALOG, key=lambda x: x["price"])[:3]
        scored = [
            {**item, "price": min(budget, item["price"]), "score": 72}
            for item in cheapest
        ]

    scored.sort(key=lambda x: (-x["score"], x["price"]))
    top = scored[:4]
    ranked = [
        {
            "rank": idx + 1,
            "title": it["title"],
            "price": it["price"],
            "why": it["why"],
            "score": it["score"],
            "query": it["title"],
        }
        for idx, it in enumerate(top)
    ]

    best_overall = ranked[0]
    best_budget = min(ranked, key=lambda x: x["price"])
    most_personalized = max(ranked, key=lambda x: (x["score"], -x["price"]))

    # Find best 2-item combination strictly inside budget
    combo = None
    for i in range(len(top)):
        for j in range(i + 1, len(top)):
            total = top[i]["price"] + top[j]["price"]
            if total <= budget:
                combo = {
                    "title": f"{top[i]['title']} + {top[j]['title']}",
                    "total_price": total,
                    "items": [top[i]["title"], top[j]["title"]],
                    "why": f"Pairs two top-ranked picks while staying under ₹{budget}.",
                }
                break
        if combo:
            break
    if not combo:
        combo = {
            "title": f"{best_overall['title']} + Handwritten Festive Card",
            "total_price": best_overall["price"],
            "items": [best_overall["title"], "Festive Gift Wrap & Card"],
            "why": f"Keeps the total strictly inside ₹{budget} with a personal touch.",
        }

    recipient_label = profile["receiver_name"] or (rel.title() if rel else "you")
    interest_hint = (profile["interests"] or profile["hobbies"] or ["thoughtful surprises"])[0]
    gift_message = (
        f"Happy {occasion}, {recipient_label}! Picked something special inspired by your love for "
        f"{interest_hint} — hope it brings a big smile and cozy festive vibes! 🎄✨"
    )

    return {
        "ranked_recommendations": ranked,
        "best_overall": {"title": best_overall["title"], "price": best_overall["price"], "why": best_overall["why"]},
        "best_budget": {"title": best_budget["title"], "price": best_budget["price"], "why": best_budget["why"]},
        "most_personalized": {"title": most_personalized["title"], "price": most_personalized["price"], "why": most_personalized["why"]},
        "gift_combination": combo,
        "gift_message": gift_message,
    }


def _build_prompt(profile):
    return (
        f"User situation: {profile['prompt'] or 'Suggest ranked Secret Santa gifts.'}\n"
        f"Receiver: {profile['receiver_name']} | Relationship: {profile['relationship'] or 'unspecified'}\n"
        f"Occasion: {profile['occasion'] or 'Secret Santa'}\n"
        f"Age range (optional): {profile['age_range'] or 'not provided'}\n"
        f"Interests: {', '.join(profile['interests']) or 'none specified'}\n"
        f"Hobbies: {', '.join(profile['hobbies']) or 'none specified'}\n"
        f"Dislikes / Avoid: {', '.join(profile['dislikes']) or 'none specified'}\n"
        f"Wishlist summary: {json.dumps(profile['wishlist'], default=str)[:800]}\n"
        f"Strict Budget: INR {profile['budget_inr']}\n"
        f"Recent context: {' | '.join(profile['history'][-4:])}\n"
        "Return ONLY the structured JSON object with 3-4 ranked recommendations."
    )


def _invoke_bedrock(prompt_text):
    client = boto3.client("bedrock-runtime")
    res = client.converse(
        modelId=BEDROCK_MODEL_ID,
        system=[{"text": SYSTEM_PROMPT}],
        messages=[{"role": "user", "content": [{"text": prompt_text}]}],
        inferenceConfig={"maxTokens": 900, "temperature": 0.6},
    )
    parts = res.get("output", {}).get("message", {}).get("content", [])
    return "\n".join(p.get("text", "") for p in parts if "text" in p).strip()


def lambda_handler(event, context):
    try:
        data = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return response(400, {"error": "Invalid JSON body"})

    try:
        budget_inr = max(100, int(data.get("budget_inr", 500)))
    except (TypeError, ValueError):
        return response(400, {"error": "budget_inr must be a valid integer"})

    group_id = str(data.get("group_id", "")).strip()
    user_id = get_user_id(event)
    db_prefs = None
    table = None

    if group_id and user_id:
        try:
            table = get_table()
            db_prefs = _load_match_preferences_from_db(table, group_id, user_id)
        except Exception:
            logger.warning("Could not load receiver preferences from DynamoDB", exc_info=True)

    merged_wishlist = data.get("wishlist") if isinstance(data.get("wishlist"), dict) else {}
    if db_prefs and isinstance(db_prefs.get("wishlist"), dict):
        merged_wishlist = {**db_prefs["wishlist"], **merged_wishlist}

    merged_interests = _normalize_list(data.get("interests"))
    if db_prefs:
        for item in _normalize_list(db_prefs.get("interests")):
            if item not in merged_interests:
                merged_interests.append(item)

    profile = {
        "receiver_name": str(data.get("receiver_name") or (db_prefs or {}).get("receiver_name") or "your recipient").strip(),
        "relationship": str(data.get("relationship", "")).strip(),
        "occasion": str(data.get("occasion", "")).strip() or "Secret Santa",
        "age_range": str(data.get("age_range", "")).strip(),
        "interests": merged_interests,
        "hobbies": _normalize_list(data.get("hobbies")) or _normalize_list(merged_wishlist.get("hobbies")),
        "dislikes": _normalize_list(data.get("dislikes")) or _normalize_list(merged_wishlist.get("dislikes")),
        "wishlist": merged_wishlist,
        "budget_inr": budget_inr,
        "prompt": str(data.get("prompt", "")).strip(),
        "history": data.get("history", []) if isinstance(data.get("history"), list) else [],
    }

    prompt_text = _build_prompt(profile)
    engine = "smart-ranked-fallback"
    result = None

    # 1. Try Strands Agents (orchestration when bundled in Linux layer / container)
    if STRANDS_AVAILABLE:
        try:
            agent = Agent(system_prompt=SYSTEM_PROMPT)
            raw = str(agent(prompt_text))
            parsed = _extract_json(raw)
            if parsed:
                result = parsed
                engine = "strands-agents"
            else:
                fallback = _rank_fallback(profile)
                fallback["raw_ai_note"] = raw
                result = fallback
                engine = "strands-agents"
        except Exception:
            logger.exception("Strands Agent failed; trying Amazon Bedrock directly")

    # 2. Try Amazon Bedrock directly via built-in boto3 (no extra Lambda deps)
    if result is None:
        try:
            raw = _invoke_bedrock(prompt_text)
            parsed = _extract_json(raw)
            if parsed:
                result = parsed
                engine = "amazon-bedrock"
            elif raw:
                fallback = _rank_fallback(profile)
                fallback["raw_ai_note"] = raw
                result = fallback
                engine = "amazon-bedrock"
        except Exception:
            logger.exception("Amazon Bedrock invoke failed; using smart ranked fallback")

    # 3. Deterministic smart ranked fallback
    if result is None:
        result = _rank_fallback(profile)
        engine = "smart-ranked-fallback"

    if table and group_id and user_id:
        _cache_recommendations(table, group_id, user_id, engine, result)

    return response(
        200,
        {
            "engine": engine,
            "preferences_loaded_from_db": bool(db_prefs),
            "budget_inr": budget_inr,
            **result,
        },
    )
