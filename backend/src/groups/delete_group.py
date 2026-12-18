from boto3.dynamodb.conditions import Key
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

    table = get_table()
    pk = f"GROUP#{group_id}"
    group = table.get_item(Key={"PK": pk, "SK": "METADATA"}).get("Item")
    if not group:
        return response(404, {"error": "Group not found"})
    if not is_group_admin(group, user_id, allow_co_admin=False):
        return response(403, {"error": "Only the Group Admin can delete this group"})

    items = table.query(KeyConditionExpression=Key("PK").eq(pk)).get("Items", [])
    with table.batch_writer() as batch:
        for item in items:
            batch.delete_item(Key={"PK": item["PK"], "SK": item["SK"]})
    return response(200, {"message": "Group deleted", "deleted_items": len(items)})
