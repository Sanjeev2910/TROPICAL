from boto3.dynamodb.conditions import Key
from common.auth import get_user_id
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    user_id = get_user_id(event)
    if not user_id:
        return response(401, {"error": "Unauthorized"})

    group_id = (event.get("pathParameters") or {}).get("group_id")
    params = event.get("queryStringParameters") or {}
    thread_id = params.get("thread_id", "general")
    if not group_id:
        return response(400, {"error": "group_id is required"})

    table = get_table()
    member = table.get_item(Key={"PK": f"GROUP#{group_id}", "SK": f"MEMBER#{user_id}"}).get("Item")
    if not member:
        return response(403, {"error": "You are not a member of this group"})

    pk = f"CHAT#{group_id}#{thread_id}"
    items = table.query(KeyConditionExpression=Key("PK").eq(pk)).get("Items", [])
    return response(200, {"messages": items})
