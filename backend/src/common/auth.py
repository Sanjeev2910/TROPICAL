def get_claims(event):
    return (event.get("requestContext", {}).get("authorizer", {}).get("claims")) or {}


def get_user_id(event):
    """Return the authenticated Cognito user ID (`sub`) from API Gateway authorizer claims."""
    return get_claims(event).get("sub")


def get_user_name(event, default="Member"):
    claims = get_claims(event)
    return claims.get("name") or claims.get("email") or default


def is_group_admin(group_item, user_id, allow_co_admin=False):
    if not group_item or not user_id:
        return False
    if group_item.get("admin_user_id") == user_id:
        return True
    if allow_co_admin and user_id in (group_item.get("co_admin_ids") or []):
        return True
    return False
