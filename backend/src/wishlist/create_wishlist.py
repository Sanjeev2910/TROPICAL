import json
from common.auth import get_user_id
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    user_id = get_user_id(event)
    if not user_id:
        return response(401, {"error": "Unauthorized"})

    try:
        data = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return response(400, {"error": "Invalid JSON body"})

    group_id = (event.get("pathParameters") or {}).get("group_id") or data.get("group_id")
    if not group_id:
        return response(400, {"error": "group_id is required"})

    table = get_table()
    member_key = {"PK": f"GROUP#{group_id}", "SK": f"MEMBER#{user_id}"}
    member = table.get_item(Key=member_key).get("Item")
    if not member:
        return response(403, {"error": "You are not a member of this group"})

    wishlist = data.get("wishlist") or {}
    interests = data.get("interests", member.get("interests", []))
    wishlist_note = str(data.get("wishlist_note") or wishlist.get("likes") or "").strip()

    table.update_item(
        Key=member_key,
        UpdateExpression="SET interests = :i, wishlist_note = :w, wishlist = :wl",
        ExpressionAttributeValues={
            ":i": interests,
            ":w": wishlist_note,
            ":wl": wishlist,
        },
    )
    return response(200, {"message": "Wishlist saved"})
