import json
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key
from common.auth import get_user_id, is_group_admin
from common.database import get_table
from common.response import response
from draw.run_draw import solve_pairing


def _is_allowed(giver, receiver, exclusions):
    if not giver or not receiver or giver == receiver:
        return False
    return receiver not in set(exclusions.get(giver, []))


def repair_pairing_after_dropout(current_pairing, dropped_id, exclusions):
    """
    Surgically repair a Secret Santa assignment when `dropped_id` leaves late.

    Returns (new_pairing, strategy, changed_givers) where:
      - DIRECT_PATCH: 1 reassignment (santa_of_dropped -> receiver_of_dropped)
      - MINIMAL_SWAP: 2 reassignments (single safe swap with another pair)
      - SAFE_REDRAW:  full valid re-draw over remaining members as last resort
    Returns (None, None, []) if no valid pairing exists.
    """
    if dropped_id not in current_pairing:
        return None, None, []

    remaining_ids = [uid for uid in current_pairing.keys() if uid != dropped_id]
    if len(remaining_ids) < 3:
        return None, None, []

    santa_of_dropped = next(
        (g for g, r in current_pairing.items() if r == dropped_id and g != dropped_id),
        None,
    )
    receiver_of_dropped = current_pairing.get(dropped_id)

    base = {g: r for g, r in current_pairing.items() if g != dropped_id}

    # Strategy 1: Zero-disruption direct patch (A -> D -> B becomes A -> B)
    if santa_of_dropped and receiver_of_dropped and _is_allowed(santa_of_dropped, receiver_of_dropped, exclusions):
        patched = dict(base)
        patched[santa_of_dropped] = receiver_of_dropped
        return patched, "DIRECT_PATCH", [santa_of_dropped]

    # Strategy 2: Minimal single swap with one existing pair (x -> y)
    if santa_of_dropped and receiver_of_dropped:
        for other_giver in remaining_ids:
            if other_giver == santa_of_dropped:
                continue
            other_receiver = base.get(other_giver)
            if not other_receiver or other_receiver == receiver_of_dropped:
                continue
            if _is_allowed(santa_of_dropped, other_receiver, exclusions) and _is_allowed(
                other_giver, receiver_of_dropped, exclusions
            ):
                swapped = dict(base)
                swapped[santa_of_dropped] = other_receiver
                swapped[other_giver] = receiver_of_dropped
                return swapped, "MINIMAL_SWAP", [santa_of_dropped, other_giver]

    # Strategy 3: Full valid re-draw over remaining members (still never exposed)
    redrawn = solve_pairing(remaining_ids, exclusions)
    if not redrawn:
        return None, None, []
    changed = [g for g in remaining_ids if base.get(g) != redrawn.get(g)]
    return redrawn, "SAFE_REDRAW", changed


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

    dropped_id = str(data.get("member_user_id") or "").strip()
    if not dropped_id:
        return response(400, {"error": "member_user_id is required"})

    table = get_table()
    pk = f"GROUP#{group_id}"
    group = table.get_item(Key={"PK": pk, "SK": "METADATA"}).get("Item")
    if not group:
        return response(404, {"error": "Group not found"})
    if not is_group_admin(group, user_id, allow_co_admin=True):
        return response(403, {"error": "Only Admin or Co-Admin can handle a dropout"})
    if dropped_id == group.get("admin_user_id"):
        return response(400, {"error": "The primary Group Admin cannot drop out directly"})

    members = table.query(
        KeyConditionExpression=Key("PK").eq(pk) & Key("SK").begins_with("MEMBER#")
    ).get("Items", [])
    names = {m["SK"].replace("MEMBER#", ""): m.get("name", "Member") for m in members}
    exclusions = {
        m["SK"].replace("MEMBER#", ""): m.get("exclude_user_ids", []) for m in members
    }

    if dropped_id not in names:
        return response(404, {"error": "Member not found in group"})

    matches = table.query(
        KeyConditionExpression=Key("PK").eq(pk) & Key("SK").begins_with("MATCH#")
    ).get("Items", [])

    # If draw has NOT run yet, just remove member and report clean removal
    if not matches:
        table.delete_item(Key={"PK": pk, "SK": f"MEMBER#{dropped_id}"})
        return response(
            200,
            {
                "message": "Member removed before draw.",
                "strategy": "PRE_DRAW_REMOVAL",
                "reassigned_count": 0,
                "unchanged_count": len(names) - 1,
                "remaining_members": len(names) - 1,
            },
        )

    current_pairing = {
        m["SK"].replace("MATCH#", ""): m["receiver_id"] for m in matches
    }
    repaired, strategy, changed_givers = repair_pairing_after_dropout(
        current_pairing, dropped_id, exclusions
    )
    if not repaired:
        return response(
            409,
            {
                "error": "No valid pairing remains after this dropout (need at least 3 compatible members)."
            },
        )

    now = datetime.now(timezone.utc).isoformat()
    with table.batch_writer() as batch:
        batch.delete_item(Key={"PK": pk, "SK": f"MEMBER#{dropped_id}"})
        batch.delete_item(Key={"PK": pk, "SK": f"MATCH#{dropped_id}"})
        for giver in changed_givers:
            receiver = repaired[giver]
            batch.put_item(
                Item={
                    "PK": pk,
                    "SK": f"MATCH#{giver}",
                    "receiver_id": receiver,
                    "receiver_name": names.get(receiver, "Member"),
                    "updated_at": now,
                    "reassigned_due_to_dropout": True,
                }
            )

    # IMPORTANT: Never return any giver->receiver assignments in the response!
    unchanged_count = len(repaired) - len(changed_givers)
    return response(
        200,
        {
            "message": "Dropout handled safely without revealing any matches.",
            "strategy": strategy,
            "reassigned_count": len(changed_givers),
            "unchanged_count": unchanged_count,
            "remaining_members": len(repaired),
        },
    )
