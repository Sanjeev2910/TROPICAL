from boto3.dynamodb.conditions import Key
from common.database import get_table
from common.response import response


def lambda_handler(event, context):
    table = get_table()
    group_id = event["pathParameters"]["group_id"]
    pk = f"GROUP#{group_id}"
    items = table.query(KeyConditionExpression=Key("PK").eq(pk)).get("Items", [])
    with table.batch_writer() as batch:
        for item in items:
            batch.delete_item(Key={"PK": item["PK"], "SK": item["SK"]})
    return response(200, {"message": "Group deleted", "deleted_items": len(items)})