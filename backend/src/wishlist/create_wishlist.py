import json
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    data = json.loads(event.get("body") or "{}")
    table.update_item(
        Key={"PK": f"GROUP#{data['group_id']}", "SK": f"MEMBER#{data['user_id']}"},
        UpdateExpression="SET interests = :i, wishlist_note = :w",
        ExpressionAttributeValues={
            ":i": data.get("interests", []),
            ":w": data.get("wishlist_note", ""),
        },
    )
    return response(200, {"message": "Wishlist saved"})