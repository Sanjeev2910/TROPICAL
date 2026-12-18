import json
from common.response import response

try:
    from strands import Agent
    STRANDS_AVAILABLE = True
except ImportError:
    STRANDS_AVAILABLE = False


def lambda_handler(event, context):
    data = json.loads(event.get("body") or "{}")
    interests = data.get("interests", [])
    budget_inr = int(data.get("budget_inr", 500))
    receiver_name = data.get("receiver_name", "your match")

    if STRANDS_AVAILABLE:
        agent = Agent(
            system_prompt="You are a festive Secret Santa gift advisor for Indian college students."
        )
        prompt = f"Suggest 3 gifts under INR {budget_inr} for {receiver_name}. Interests: {interests}."
        return response(200, {"engine": "strands-agents", "suggestions": str(agent(prompt))})

    return response(200, {
        "engine": "smart-fallback",
        "suggestions": [
            {"title": "Thermal Steel Coffee Mug (350ml)", "price": min(budget_inr, 399)},
            {"title": "Custom Desk Mat & Cable Organizer", "price": min(budget_inr, 450)},
            {"title": "Handcrafted Chai Kulhads (Set of 2)", "price": min(budget_inr, 350)},
        ],
    })