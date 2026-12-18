import json
import logging
from common.response import response

logger = logging.getLogger(__name__)

try:
    from strands import Agent
    STRANDS_AVAILABLE = True
except ImportError:
    STRANDS_AVAILABLE = False


RELATIONSHIP_FALLBACKS = {
    "girlfriend": [
        {"category": "Trending Jewelry", "title": "Minimalist Heart / Initial Pendant Necklace", "price": 499},
        {"category": "Cozy Aesthetic", "title": "Scented Soy Candle + Fairy Lights Gift Hamper", "price": 699},
        {"category": "Self-Care", "title": "Lip Gloss, Hand Cream & Satin Scrunchie Combo", "price": 599},
        {"category": "Room Decor", "title": "Photo Clip LED String Lights + Cute Desk Frame", "price": 449},
    ],
    "boyfriend": [
        {"category": "Everyday Essential", "title": "Minimalist Leather Wallet & Keychain Gift Box", "price": 599},
        {"category": "Trending Tech", "title": "Matte Black Insulated Travel Tumbler / Sipper", "price": 549},
        {"category": "Style", "title": "Classic Analog Wristwatch (Minimal Dial)", "price": 899},
        {"category": "Grooming", "title": "Men's Perfume & Grooming Travel Combo", "price": 699},
    ],
    "mom": [
        {"category": "Home & Kitchen", "title": "Handcrafted Ceramic Tea & Coffee Cup Set", "price": 599},
        {"category": "Fashion", "title": "Elegant Floral Silk-Blend Dupatta / Stole", "price": 699},
        {"category": "Wellness", "title": "Aromatherapy Diffuser + Lavender Candle Set", "price": 549},
        {"category": "Memory Gift", "title": "Personalized Wooden Photo Frame / Tabletop Lamp", "price": 499},
    ],
    "dad": [
        {"category": "Classic", "title": "Leather Wallet & Reversible Belt Combo Box", "price": 799},
        {"category": "Daily Utility", "title": "Vacuum Insulated Steel Flask (750ml)", "price": 599},
        {"category": "Desk Set", "title": "Executive Hardcover Diary & Metal Pen Set", "price": 449},
        {"category": "Comfort", "title": "Soft Cushioned Memory Foam Home Slippers", "price": 649},
    ],
    "sister": [
        {"category": "Trending Accessories", "title": "Pastel Hair Claw Clips & Satin Scrunchie Box", "price": 399},
        {"category": "Jewelry", "title": "Dainty Charm Bracelet / Gold-Tone Hoop Earrings", "price": 499},
        {"category": "Self-Care", "title": "Sheet Masks, Lip Balm & Cute Pouch Hamper", "price": 549},
        {"category": "College Style", "title": "Aesthetic Canvas Tote Bag + Pastel Gel Pens", "price": 449},
    ],
    "brother": [
        {"category": "Room / Desk", "title": "RGB LED Strip Light for Desk / Gaming Setup", "price": 499},
        {"category": "Carry Gear", "title": "Compact Crossbody Sling Bag (Everyday)", "price": 699},
        {"category": "Active", "title": "Leakproof Steel Gym Shaker / Sipper Bottle", "price": 449},
        {"category": "Style", "title": "Classic Cap + UV Sunglasses Gift Combo", "price": 599},
    ],
    "friend": [
        {"category": "Fun & Games", "title": "Trending Card Game Set (UNO Flip / Deal)", "price": 399},
        {"category": "Desk Vibe", "title": "Aesthetic Ceramic Mug + Cork Coaster Set", "price": 399},
        {"category": "Audio", "title": "Compact Portable Mini Bluetooth Speaker", "price": 699},
        {"category": "Gourmet", "title": "Artisan Coffee & Dark Chocolate Gift Box", "price": 499},
    ],
    "relative": [
        {"category": "Festive Favorite", "title": "Assorted Dry Fruits & Gourmet Chocolate Hamper", "price": 699},
        {"category": "Home Decor", "title": "Warm Ceramic / Brass Aroma Lamp Set", "price": 599},
        {"category": "Cozy", "title": "Soft Plush Fleece Throw Blanket", "price": 799},
        {"category": "Utility", "title": "Vacuum Insulated Steel Tea Flask Set", "price": 649},
    ],
}


def _fallback_suggestions(budget_inr, relationship=""):
    key = str(relationship or "").strip().lower()
    picks = RELATIONSHIP_FALLBACKS.get(key) or RELATIONSHIP_FALLBACKS["friend"]
    return [
        {
            "category": item["category"],
            "title": item["title"],
            "price": min(budget_inr, item["price"]),
            "reason": f"Trending {key or 'thoughtful'} gift idea well within your ₹{budget_inr} budget.",
        }
        for item in picks
        if item["price"] <= max(budget_inr, 450)
    ] or [
        {
            "category": picks[0]["category"],
            "title": picks[0]["title"],
            "price": budget_inr,
            "reason": f"Popular gift pick adjusted to your ₹{budget_inr} budget.",
        }
    ]


def lambda_handler(event, context):
    try:
        data = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return response(400, {"error": "Invalid JSON body"})

    interests = data.get("interests", [])
    dislikes = data.get("dislikes", "")
    user_prompt = str(data.get("prompt", "")).strip()
    receiver_name = str(data.get("receiver_name", "your recipient")).strip()
    relationship = str(data.get("relationship", "")).strip()
    occasion = str(data.get("occasion", "")).strip()
    personality = str(data.get("personality", "")).strip()
    history = data.get("history", [])

    try:
        budget_inr = max(100, int(data.get("budget_inr", 500)))
    except (TypeError, ValueError):
        return response(400, {"error": "budget_inr must be a valid integer"})

    if STRANDS_AVAILABLE:
        try:
            agent = Agent(
                system_prompt=(
                    "You are a warm, smart Indian Gift Advisor AI. "
                    "Users explain who they want to gift (girlfriend, boyfriend, mom, dad, sister, brother, "
                    "best friend, relative, teacher, etc.), their situation, occasion, likes, and budget in INR. "
                    "Suggest 4 real, specific, trending gift ideas in India strictly under the user's budget — "
                    "never give vague placeholders. Include a short reason why each fits their situation."
                )
            )
            context_parts = [f"Budget: INR {budget_inr}"]
            if relationship:
                context_parts.append(f"Recipient relationship: {relationship}")
            if occasion:
                context_parts.append(f"Occasion: {occasion}")
            if personality:
                context_parts.append(f"Interests/Vibe: {personality}")
            if interests:
                context_parts.append(f"Interests: {interests}")
            if dislikes:
                context_parts.append(f"Avoid: {dislikes}")
            if isinstance(history, list) and history:
                recent = " | ".join(str(h) for h in history[-4:])
                context_parts.append(f"Conversation context: {recent}")

            base = user_prompt or f"Suggest 4 trending gifts for {receiver_name}."
            prompt = f"{base}\nContext: " + " ; ".join(context_parts)
            return response(200, {"engine": "strands-agents", "suggestions": str(agent(prompt))})
        except Exception:
            logger.exception("Strands Agent execution failed; falling back to relationship catalog")

    return response(
        200,
        {
            "engine": "smart-fallback",
            "relationship": relationship or "friend",
            "suggestions": _fallback_suggestions(budget_inr, relationship),
        },
    )
