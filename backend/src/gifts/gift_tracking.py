import json
from datetime import datetime, timezone
from common.auth import get_user_id
from common.database import get_table
from common.response import response

VALID_STATUSES = ("DECIDING", "BOUGHT", "WRAPPED", "DELIVERED")


def lambda_handler(event, context):
    user_id = get_user_id(event)
    if not user_id:
        return response(401, {"error": "Unauthorized"})

    try:
        data = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return response(400, {"error": "Invalid JSON body"})

    group_id = (event.get("pathParameters") or {}).get("group_id") or data.get("group_id")
    status = str(data.get("status", "DECIDING")).strip().upper()
    if not group_id:
        return response(400, {"error": "group_id is required"})
    if status not in VALID_STATUSES:
        return response(400, {"error": f"status must be one of {', '.join(VALID_STATUSES)}"})

    table = get_table()
    pk = f"GROUP#{group_id}"
    member = table.get_item(Key={"PK": pk, "SK": f"MEMBER#{user_id}"}).get("Item")
    if not member:
        return response(403, {"error": "You are not a member of this group"})

    now = datetime.now(timezone.utc).isoformat()
    table.put_item(
        Item={
            "PK": pk,
            "SK": f"GIFT#{user_id}",
            "user_id": user_id,
            "status": status,
            "updated_at": now,
        }
    )
    return response(200, {"message": "Gift status updated", "status": status, "updated_at": now})
