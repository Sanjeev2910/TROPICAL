import random
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key
from common.auth import get_user_id, is_group_admin
from common.database import get_table
from common.response import response


def solve_pairing(member_ids, exclusions):
    if len(member_ids) < 3:
        return None
    givers = list(member_ids)
    random.shuffle(givers)
    used = set()
    assignment = {}

    def backtrack(idx):
        if idx == len(givers):
            return True
        giver = givers[idx]
        blocked = set(exclusions.get(giver, [])) | {giver}
        candidates = [m for m in member_ids if m not in used and m not in blocked]
        random.shuffle(candidates)
        for receiver in candidates:
            assignment[giver] = receiver
            used.add(receiver)
            if backtrack(idx + 1):
                return True
            used.remove(receiver)
            del assignment[giver]
        return False

    return assignment if backtrack(0) else None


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
    if not is_group_admin(group, user_id, allow_co_admin=True):
        return response(403, {"error": "Only Admin or Co-Admin can run the draw"})

    members = table.query(
        KeyConditionExpression=Key("PK").eq(pk) & Key("SK").begins_with("MEMBER#")
    ).get("Items", [])

    member_ids = [m["SK"].replace("MEMBER#", "") for m in members]
    names = {m["SK"].replace("MEMBER#", ""): m.get("name", "Member") for m in members}
    exclusions = {m["SK"].replace("MEMBER#", ""): m.get("exclude_user_ids", []) for m in members}

    pairing = solve_pairing(member_ids, exclusions)
    if not pairing:
        return response(409, {"error": "No valid pairing found. Check exclusions."})

    now = datetime.now(timezone.utc).isoformat()
    with table.batch_writer() as batch:
        for g, r in pairing.items():
            batch.put_item(
                Item={
                    "PK": pk,
                    "SK": f"MATCH#{g}",
                    "receiver_id": r,
                    "receiver_name": names[r],
                    "created_at": now,
                }
            )
    table.update_item(
        Key={"PK": pk, "SK": "METADATA"},
        UpdateExpression="SET #s = :d",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={":d": "DRAWN"},
    )
    return response(200, {"message": "Draw complete!", "count": len(pairing)})
