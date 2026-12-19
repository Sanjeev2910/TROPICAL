# Database Schema — Secret Santa, Sorted

The backend uses a **single-table Amazon DynamoDB design** (`SecretSantaTable`) with `PAY_PER_REQUEST` (on-demand) billing.

## Table Keys & Indexes

| Component | Name | Type | Purpose |
|---|---|---|---|
| Partition Key | `PK` | String (`HASH`) | Scopes entity collection (`GROUP#<id>` or `CHAT#<gid>#<tid>`) |
| Sort Key | `SK` | String (`RANGE`) | Differentiates entity type and record ID |
| Global Secondary Index | `InviteCodeIndex` | `invite_code` (`HASH`), Projection: `ALL` | O(1) lookup for `POST /groups/join` and unique invite code check (no table scan) |

---

## Entity Patterns

### 1. Group Metadata
- **`PK`:** `GROUP#<group_id>`
- **`SK`:** `METADATA`
- **Attributes:**
  - `group_id` (String)
  - `group_name` (String)
  - `visibility` (`PRIVATE` | `PUBLIC`)
  - `invite_code` (String, indexed by `InviteCodeIndex`)
  - `budget_inr` (Number)
  - `exchange_date` (String, `YYYY-MM-DD`)
  - `admin_user_id` (String, Cognito `sub`)
  - `co_admin_ids` (List of Strings)
  - `status` (`OPEN` | `DRAWN`)
  - `created_at` (ISO-8601 UTC String)

### 2. Group Member & Private Wishlist
- **`PK`:** `GROUP#<group_id>`
- **`SK`:** `MEMBER#<user_id>`
- **Attributes:**
  - `user_id` (String, Cognito `sub`)
  - `name` (String)
  - `role` (`ADMIN` | `CO_ADMIN` | `MEMBER`)
  - `interests` (List of Strings)
  - `exclude_user_ids` (List of Strings)
  - `wishlist_note` (String)
  - `wishlist` (Map: `products`, `likes`, `dislikes`, `hobbies`, `colors`, `alreadyOwned`, `shippingCity`, `shippingNote`)
  - `joined_at` (ISO-8601 UTC String)

### 3. Secret Match Assignment
- **`PK`:** `GROUP#<group_id>`
- **`SK`:** `MATCH#<giver_user_id>`
- **Attributes:**
  - `receiver_id` (String, Cognito `sub`)
  - `receiver_name` (String)
  - `created_at` / `updated_at` (ISO-8601 UTC String)
  - `reassigned_due_to_dropout` (Boolean, optional)
- **Privacy Guarantee:** `GET /groups/{group_id}/my-match` performs a single `GetItem` using the caller's verified Cognito `sub` — no user can query another giver's `MATCH#` row.

### 4. Gift Status Tracker
- **`PK`:** `GROUP#<group_id>`
- **`SK`:** `GIFT#<santa_user_id>`
- **Attributes:**
  - `user_id` (String)
  - `status` (`DECIDING` | `BOUGHT` | `WRAPPED` | `DELIVERED`)
  - `updated_at` (ISO-8601 UTC String)

### 5. Anonymous Chat Messages
- **`PK`:** `CHAT#<group_id>#<thread_id>`
- **`SK`:** `MSG#<iso_timestamp>`
- **Attributes:**
  - `text` (String)
  - `sender_role` (`SANTA` | `RECEIVER`)
  - `created_at` (ISO-8601 UTC String)

---

## Key Access Patterns

| Operation | DynamoDB Call | Key / Index |
|---|---|---|
| Create group + admin | `BatchWriteItem` | `GROUP#<id>` / `METADATA` & `MEMBER#<admin>` |
| Lookup invite code | `Query` | `InviteCodeIndex` (`invite_code = :code`) |
| Fetch group metadata | `GetItem` | `GROUP#<id>` / `METADATA` |
| List all members | `Query` | `PK = GROUP#<id>` AND `begins_with(SK, "MEMBER#")` |
| Fetch caller's match | `GetItem` | `GROUP#<id>` / `MATCH#<jwt_sub>` |
| Repair late dropout | `Query` + `BatchWriteItem` | Delete dropped `MEMBER#`/`MATCH#`, update only changed `MATCH#` items |
| Update wishlist | `UpdateItem` | `GROUP#<id>` / `MEMBER#<jwt_sub>` |
| Update gift status | `PutItem` | `GROUP#<id>` / `GIFT#<jwt_sub>` |
| Read chat thread | `Query` | `PK = CHAT#<gid>#<tid>` |
| Delete entire group | `Query` + `BatchWriteItem` | All items with `PK = GROUP#<id>` |
