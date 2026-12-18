import json
import random
import string
import uuid
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key
from common.auth import get_user_id, get_user_name
from common.database import get_table
from common.response import response


def _invite_code():
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


def _unique_invite_code(table, attempts=5):
    for _ in range(attempts):
        code = _invite_code()
        existing = table.query(
            IndexName="InviteCodeIndex",
            KeyConditionExpression=Key("invite_code").eq(code),
            Limit=1,
        ).get("Items", [])
        if not existing:
            return code
    return f"{_invite_code()}{uuid.uuid4().hex[:2].upper()}"


def lambda_handler(event, context):
    admin_id = get_user_id(event)
    if not admin_id:
        return response(401, {"error": "Unauthorized"})

    try:
        data = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return response(400, {"error": "Invalid JSON body"})

    group_name = str(data.get("group_name", "")).strip()
    visibility = str(data.get("visibility", "PRIVATE")).upper()
    exchange_date = str(data.get("exchange_date", "2026-12-24")).strip()

    try:
        budget_inr = int(data.get("budget_inr", 500))
    except (TypeError, ValueError):
        return response(400, {"error": "budget_inr must be a valid integer"})

    if budget_inr <= 0:
        return response(400, {"error": "budget_inr must be greater than 0"})
    if visibility not in ("PRIVATE", "PUBLIC"):
        return response(400, {"error": "visibility must be PRIVATE or PUBLIC"})
    if not group_name:
        return response(400, {"error": "group_name is required"})

    table = get_table()
    group_id = str(uuid.uuid4())[:8]
    invite_code = _unique_invite_code(table)
    now = datetime.now(timezone.utc).isoformat()
    pk = f"GROUP#{group_id}"
    admin_name = str(data.get("admin_name") or get_user_name(event, "Host")).strip()

    with table.batch_writer() as batch:
        batch.put_item(
            Item={
                "PK": pk,
                "SK": "METADATA",
                "group_id": group_id,
                "group_name": group_name,
                "visibility": visibility,
                "invite_code": invite_code,
                "budget_inr": budget_inr,
                "exchange_date": exchange_date,
                "admin_user_id": admin_id,
                "co_admin_ids": [],
                "status": "OPEN",
                "created_at": now,
            }
        )
        batch.put_item(
            Item={
                "PK": pk,
                "SK": f"MEMBER#{admin_id}",
                "user_id": admin_id,
                "name": admin_name,
                "role": "ADMIN",
                "interests": data.get("interests", []),
                "exclude_user_ids": [],
                "joined_at": now,
            }
        )

    return response(
        201,
        {
            "group_id": group_id,
            "invite_code": invite_code,
            "group_name": group_name,
            "visibility": visibility,
            "budget_inr": budget_inr,
            "exchange_date": exchange_date,
            "role": "ADMIN",
        },
    )
