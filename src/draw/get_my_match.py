from common.auth import get_user_id
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    group_id = event["pathParameters"]["group_id"]
    user_id = get_user_id(event)
    if not user_id:
        return response(400, {"error": "user_id required"})

    pk = f"GROUP#{group_id}"
    match = table.get_item(Key={"PK": pk, "SK": f"MATCH#{user_id}"}).get("Item")
    if not match:
        return response(404, {"error": "Draw not completed yet."})

    receiver = table.get_item(Key={"PK": pk, "SK": f"MEMBER#{match['receiver_id']}"}).get("Item", {})
    return response(200, {
        "receiver_name": match.get("receiver_name"),
        "interests": receiver.get("interests", []),
        "wishlist_note": receiver.get("wishlist_note", ""),
    })