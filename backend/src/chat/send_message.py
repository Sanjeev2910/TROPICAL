import json
from datetime import datetime, timezone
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
    thread_id = str(data.get("thread_id", "general")).strip()
    text = str(data.get("text", "")).strip()
    if not group_id or not text:
        return response(400, {"error": "group_id and text are required"})

    table = get_table()
    member = table.get_item(Key={"PK": f"GROUP#{group_id}", "SK": f"MEMBER#{user_id}"}).get("Item")
    if not member:
        return response(403, {"error": "You are not a member of this group"})

    now = datetime.now(timezone.utc).isoformat()
    table.put_item(
        Item={
            "PK": f"CHAT#{group_id}#{thread_id}",
            "SK": f"MSG#{now}",
            "text": text,
            "sender_role": str(data.get("sender_role", "SANTA")).upper(),
            "created_at": now,
        }
    )
    return response(201, {"message": "Sent", "created_at": now})
