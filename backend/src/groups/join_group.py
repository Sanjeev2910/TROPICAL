import json
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key
from common.auth import get_user_id, get_user_name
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

    invite_code = str(data.get("invite_code", "")).strip().upper()
    name = str(data.get("name") or get_user_name(event, "Member")).strip()
    if not invite_code or not name:
        return response(400, {"error": "invite_code and name are required"})

    table = get_table()
    items = table.query(
        IndexName="InviteCodeIndex",
        KeyConditionExpression=Key("invite_code").eq(invite_code),
        Limit=1,
    ).get("Items", [])
    if not items:
        return response(404, {"error": "Invalid invite code"})

    group = items[0]
    member_key = {"PK": group["PK"], "SK": f"MEMBER#{user_id}"}
    existing = table.get_item(Key=member_key).get("Item")
    if existing:
        return response(
            200,
            {
                "group_id": group["group_id"],
                "group_name": group.get("group_name"),
                "budget_inr": group.get("budget_inr"),
                "exchange_date": group.get("exchange_date"),
                "invite_code": invite_code,
                "status": group.get("status", "OPEN"),
                "message": "Already a member of this group.",
            },
        )

    table.put_item(
        Item={
            **member_key,
            "user_id": user_id,
            "name": name,
            "role": "MEMBER",
            "interests": data.get("interests", []),
            "exclude_user_ids": data.get("exclude_user_ids", []),
            "joined_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return response(
        200,
        {
            "group_id": group["group_id"],
            "group_name": group.get("group_name"),
            "budget_inr": group.get("budget_inr"),
            "exchange_date": group.get("exchange_date"),
            "invite_code": invite_code,
            "status": group.get("status", "OPEN"),
            "message": f"{name} joined!",
        },
    )
