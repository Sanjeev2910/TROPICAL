def get_user_id(event):
    claims = (event.get("requestContext", {}).get("authorizer", {}).get("claims")) or {}
    params = event.get("queryStringParameters") or {}
    return claims.get("sub") or params.get("user_id")