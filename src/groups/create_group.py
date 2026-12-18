import json
import random
import string
import uuid
from datetime import datetime, timezone
from common.database import get_table
from common.response import response


def _invite_code():
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


def lambda_handler(event, context):
    table = get_table()
    data = json.loads(event.get("body") or "{}")
    group_name = data.get("group_name", "").strip()
    admin_id = data.get("admin_user_id", "").strip()
    if not group_name or not admin_id:
        return response(400, {"error": "group_name and admin_user_id required"})

    group_id = str(uuid.uuid4())[:8]
    invite_code = _invite_code()
    now = datetime.now(timezone.utc).isoformat()
    pk = f"GROUP#{group_id}"

    with table.batch_writer() as batch:
        batch.put_item(Item={
            "PK": pk, "SK": "METADATA", "group_id": group_id, "group_name": group_name,
            "invite_code": invite_code, "budget_inr": int(data.get("budget_inr", 500)),
            "admin_user_id": admin_id, "status": "OPEN", "created_at": now,
        })
        batch.put_item(Item={
            "PK": pk, "SK": f"MEMBER#{admin_id}", "user_id": admin_id,
            "name": data.get("admin_name", "Host"), "interests": data.get("interests", []),
            "exclude_user_ids": [], "joined_at": now,
        })
    return response(201, {"group_id": group_id, "invite_code": invite_code, "group_name": group_name})