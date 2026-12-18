from common.auth import get_user_id
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    user_id = get_user_id(event)
    if not user_id:
        return response(401, {"error": "Unauthorized"})

    group_id = (event.get("pathParameters") or {}).get("group_id")
    if not group_id:
        return response(400, {"error": "group_id is required"})

    table = get_table()
    pk = f"GROUP#{group_id}"
    match = table.get_item(Key={"PK": pk, "SK": f"MATCH#{user_id}"}).get("Item")
    if not match:
        return response(404, {"error": "Draw not completed yet."})

    receiver = table.get_item(Key={"PK": pk, "SK": f"MEMBER#{match['receiver_id']}"}).get("Item", {})
    return response(
        200,
        {
            "receiver_name": match.get("receiver_name"),
            "interests": receiver.get("interests", []),
            "wishlist_note": receiver.get("wishlist_note", ""),
            "wishlist": receiver.get("wishlist"),
        },
    )
