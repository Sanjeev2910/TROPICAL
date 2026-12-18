import json
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    group_id = event["pathParameters"]["group_id"]
    data = json.loads(event.get("body") or "{}")
    table.update_item(
        Key={"PK": f"GROUP#{group_id}", "SK": "METADATA"},
        UpdateExpression="SET group_name = :n, budget_inr = :b",
        ExpressionAttributeValues={
            ":n": data.get("group_name", "Secret Santa Group"),
            ":b": int(data.get("budget_inr", 500)),
        },
    )
    return response(200, {"message": "Group updated"})