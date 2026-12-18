from boto3.dynamodb.conditions import Key
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    params = event.get("queryStringParameters") or {}
    pk = f"CHAT#{params['group_id']}#{params['thread_id']}"
    items = table.query(KeyConditionExpression=Key("PK").eq(pk)).get("Items", [])
    return response(200, {"messages": items})