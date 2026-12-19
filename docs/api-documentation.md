# API Documentation — Secret Santa, Sorted

Base URL: `https://<api-id>.execute-api.<region>.amazonaws.com/prod`

All routes require an **Amazon Cognito ID Token** via `CognitoAuthorizer` (except `OPTIONS` CORS preflight):

```http
Authorization: Bearer <CognitoIdToken>
Content-Type: application/json
```

All `4XX`/`5XX` API Gateway responses include CORS headers via `GatewayResponses`.

---

## Groups

### `POST /groups`
Create a new Secret Santa group. Caller becomes `ADMIN`. Generates a unique 6-character invite code (checked against `InviteCodeIndex`).

**Request**
```json
{
  "group_name": "Elf Squad",
  "visibility": "PRIVATE",
  "budget_inr": 500,
  "exchange_date": "2026-12-24",
  "admin_name": "Himanshu",
  "interests": ["Tech", "Coffee"]
}
```
**Response `201`**
```json
{
  "group_id": "a1b2c3d4",
  "invite_code": "SNOW26",
  "group_name": "Elf Squad",
  "visibility": "PRIVATE",
  "budget_inr": 500,
  "exchange_date": "2026-12-24",
  "role": "ADMIN"
}
```
Errors: `400` invalid input/budget, `401` unauthorized.

---

### `POST /groups/join`
Join an existing group by invite code using `InviteCodeIndex` GSI. Preserves existing roles if already a member.

**Request**
```json
{
  "invite_code": "SNOW26",
  "name": "Aman",
  "interests": ["Music", "Travel"],
  "exclude_user_ids": []
}
```
**Response `200`**
```json
{
  "group_id": "a1b2c3d4",
  "group_name": "Elf Squad",
  "budget_inr": 500,
  "exchange_date": "2026-12-24",
  "invite_code": "SNOW26",
  "status": "OPEN",
  "message": "Aman joined!"
}
```
Errors: `400` missing fields, `401` unauthorized, `404` invalid invite code.

---

### `PUT /groups/{group_id}`
Update group name or budget. **Admin or Co-Admin only.**

**Request**
```json
{
  "group_name": "Elf Squad 2026",
  "budget_inr": 750
}
```
**Response `200`**: `{ "message": "Group updated", "group_name": "...", "budget_inr": 750 }`  
Errors: `400`, `401`, `403`, `404`.

---

### `DELETE /groups/{group_id}`
Delete a group and all its DynamoDB records. **Primary Admin only.**

**Response `200`**: `{ "message": "Group deleted", "deleted_items": 9 }`  
Errors: `400`, `401`, `403`, `404`.

---

## Wishlist

### `PUT /groups/{group_id}/wishlist`
Save or update the authenticated member's wishlist, interests, likes/dislikes, and private shipping info. **Group members only.**

**Request**
```json
{
  "interests": ["Tech", "Coffee"],
  "wishlist_note": "Minimal desk gear",
  "wishlist": {
    "products": [{ "id": "p1", "title": "Thermal Mug", "url": "...", "price": 399, "priority": "MUST_HAVE" }],
    "likes": "Coffee, minimal desk gear",
    "dislikes": "Strong perfume",
    "hobbies": "Coding",
    "colors": ["Black", "Emerald"],
    "alreadyOwned": "Keychain",
    "shippingCity": "Jaipur, Rajasthan",
    "shippingNote": "Hostel Block B, Room 204"
  }
}
```
**Response `200`**: `{ "message": "Wishlist saved" }`  
Errors: `400`, `401`, `403`.

---

## Draw, Dropout & Private Match

### `POST /groups/{group_id}/draw`
Run the backtracking no-conflict pairing solver across all group members. **Admin or Co-Admin only.** Never returns assignments.

**Response `200`**: `{ "message": "Draw complete!", "count": 4 }`  
Errors: `401`, `403`, `404`, `409` no valid pairing (fewer than 3 members or conflicting exclusions).

---

### `POST /groups/{group_id}/dropout`
Remove a late-dropping member and repair assignments **without revealing any matches**. **Admin or Co-Admin only.**

**Request**
```json
{
  "member_user_id": "cognito-sub-of-dropout"
}
```
**Response `200`**
```json
{
  "message": "Dropout handled safely without revealing any matches.",
  "strategy": "DIRECT_PATCH",
  "reassigned_count": 1,
  "unchanged_count": 2,
  "remaining_members": 3
}
```
Strategies: `PRE_DRAW_REMOVAL`, `DIRECT_PATCH`, `MINIMAL_SWAP`, `SAFE_REDRAW`.  
Errors: `400` (missing ID or primary admin), `401`, `403`, `404`, `409` no valid remaining pairing.

---

### `GET /groups/{group_id}/my-match`
Fetch **only the authenticated caller's** Secret Santa match (identity taken strictly from Cognito JWT `sub` claim).

**Response `200`**
```json
{
  "receiver_name": "Priya",
  "interests": ["Art", "Chai"],
  "wishlist_note": "Ceramic mug or kulhads",
  "wishlist": { "...": "..." }
}
```
Errors: `401` unauthorized, `404` draw not completed yet.

---

## Anonymous Chat

### `GET /groups/{group_id}/messages?thread_id=general`
List anonymous messages in a thread. **Group members only.**

**Response `200`**: `{ "messages": [ { "text": "...", "sender_role": "SANTA", "created_at": "..." } ] }`

### `POST /groups/{group_id}/messages`
Send an anonymous message (`SANTA` or `RECEIVER`). **Group members only.**

**Request**: `{ "thread_id": "general", "text": "Favorite snack?", "sender_role": "SANTA" }`  
**Response `201`**: `{ "message": "Sent", "created_at": "..." }`

---

## Gift Tracking

### `PUT /groups/{group_id}/gift-status`
Update the authenticated Santa's gift status. **Group members only.**

**Request**: `{ "status": "WRAPPED" }` *(one of `DECIDING`, `BOUGHT`, `WRAPPED`, `DELIVERED`)*  
**Response `200`**: `{ "message": "Gift status updated", "status": "WRAPPED", "updated_at": "..." }`

---

## AI Gift Recommendations

### `POST /suggest-gifts`
Generate trending gift ideas within budget using **Strands Agents** → **Amazon Bedrock (`amazon.nova-lite-v1:0`)** → curated relationship fallback.

**Request**
```json
{
  "prompt": "birthday gift for girlfriend under 1000",
  "receiver_name": "Girlfriend",
  "relationship": "girlfriend",
  "occasion": "Birthday",
  "interests": ["jewelry", "candles"],
  "dislikes": "",
  "budget_inr": 1000,
  "history": []
}
```
**Response `200`**
```json
{
  "engine": "amazon-bedrock",
  "suggestions": "1. Minimalist Heart Pendant Necklace..."
}
```
`engine` values: `strands-agents`, `amazon-bedrock`, or `smart-fallback` (returns structured array).
