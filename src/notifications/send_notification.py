import json
from common.response import response


def lambda_handler(event, context):
    data = json.loads(event.get("body") or "{}")
    return response(200, {"message": "Notification queued", "to": data.get("to")})