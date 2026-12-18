import json
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    data = json.loads(event.get("body") or "{}")
    table.update_item(
        Key={"PK": f"GROUP#{data['group_id']}", "SK": f"GIFT#{data['user_id']}"},
        UpdateExpression="SET #s = :s",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={":s": data.get("status", "BOUGHT")},
    )
    return response(200, {"message": "Gift status updated"})