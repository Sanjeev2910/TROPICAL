import json
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Attr
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    data = json.loads(event.get("body") or "{}")
    invite_code = data.get("invite_code", "").strip().upper()
    user_id = data.get("user_id", "").strip()
    name = data.get("name", "").strip()
    if not invite_code or not user_id or not name:
        return response(400, {"error": "invite_code, user_id, and name required"})

    items = table.scan(
        FilterExpression=Attr("SK").eq("METADATA") & Attr("invite_code").eq(invite_code)
    ).get("Items", [])
    if not items:
        return response(404, {"error": "Invalid invite code"})

    group = items[0]
    table.put_item(Item={
        "PK": group["PK"], "SK": f"MEMBER#{user_id}", "user_id": user_id,
        "name": name, "interests": data.get("interests", []),
        "exclude_user_ids": data.get("exclude_user_ids", []),
        "joined_at": datetime.now(timezone.utc).isoformat(),
    })
    return response(200, {"group_id": group["group_id"], "message": f"{name} joined!"})