import json
from datetime import datetime, timezone
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    data = json.loads(event.get("body") or "{}")
    now = datetime.now(timezone.utc).isoformat()
    table.put_item(Item={
        "PK": f"CHAT#{data['group_id']}#{data['thread_id']}",
        "SK": f"MSG#{now}",
        "text": data.get("text", ""),
        "sender_role": data.get("sender_role", "SANTA"),
        "created_at": now,
    })
    return response(201, {"message": "Sent", "created_at": now})