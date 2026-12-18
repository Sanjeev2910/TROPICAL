import json
from common.auth import get_user_id, is_group_admin
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    user_id = get_user_id(event)
    if not user_id:
        return response(401, {"error": "Unauthorized"})

    group_id = (event.get("pathParameters") or {}).get("group_id")
    if not group_id:
        return response(400, {"error": "group_id is required"})

    try:
        data = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return response(400, {"error": "Invalid JSON body"})

    table = get_table()
    pk = f"GROUP#{group_id}"
    group = table.get_item(Key={"PK": pk, "SK": "METADATA"}).get("Item")
    if not group:
        return response(404, {"error": "Group not found"})
    if not is_group_admin(group, user_id, allow_co_admin=True):
        return response(403, {"error": "Only Admin or Co-Admin can update this group"})

    try:
        budget_inr = int(data.get("budget_inr", group.get("budget_inr", 500)))
    except (TypeError, ValueError):
        return response(400, {"error": "budget_inr must be a valid integer"})

    if budget_inr <= 0:
        return response(400, {"error": "budget_inr must be greater than 0"})

    group_name = str(data.get("group_name") or group.get("group_name", "Secret Santa Group")).strip()
    table.update_item(
        Key={"PK": pk, "SK": "METADATA"},
        UpdateExpression="SET group_name = :n, budget_inr = :b",
        ExpressionAttributeValues={
            ":n": group_name,
            ":b": budget_inr,
        },
    )
    return response(200, {"message": "Group updated", "group_name": group_name, "budget_inr": budget_inr})
