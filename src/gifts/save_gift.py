import json
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    data = json.loads(event.get("body") or "{}")
    table.put_item(Item={
        "PK": f"GROUP#{data['group_id']}",
        "SK": f"GIFT#{data['user_id']}",
        "title": data.get("title"),
        "price": int(data.get("price", 0)),
        "status": "PLANNED",
    })
    return response(201, {"message": "Gift saved"})