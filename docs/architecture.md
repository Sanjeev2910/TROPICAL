# Architecture — Secret Santa, Sorted

**Secret Santa, Sorted** (`TROPICAL`) is a serverless Christmas gift exchange app built for **WeMakeDevs × AWS Winter Hacks**. It handles remote groups, budgets, private wishlists + shipping info, conflict-free pairings with exclusions, privacy-safe late dropout repair, anonymous chat, gift tracking, and AI-powered trending gift recommendations.

## System Architecture

```mermaid
flowchart LR
  User["User Browser (React 19 + Vite + Lucent UI)"]
  Amplify["AWS Amplify Hosting"]
  Cognito["Amazon Cognito (User Pool + JWT)"]
  APIGW["API Gateway (Cognito Authorizer + CORS)"]
  Lambda["AWS Lambda (Python 3.13 - 12 Functions)"]
  DDB["DynamoDB (SecretSantaTable + InviteCodeIndex GSI)"]
  AI["Amazon Bedrock (Nova Lite) / Strands Agents"]

  User --> Amplify
  User <--> Cognito
  User -->|"Authorization: Bearer JWT"| APIGW
  APIGW --> Lambda
  Lambda <--> DDB
  Lambda --> AI
```

## Core Components

### 1. Frontend (`frontend/`)
- **Framework:** React 19 + Vite with custom emerald/gold **Lucent Glass UI** (`styles/lucent.css`, `LucentNav.jsx`, `uiSound.js`).
- **Dual-Mode Operation:**
  - **Local Demo Mode:** When `VITE_API_URL` is unset, state persists in `localStorage` and local helpers (`utils/santaLogic.js`) power pairing and dropout repair cleanly without errors.
  - **Live AWS Mode:** When `VITE_API_URL`, `VITE_USER_POOL_ID`, and `VITE_USER_POOL_CLIENT_ID` are set, `services/auth.js` uses `aws-amplify/auth` (Cognito) and `services/api.js` attaches `Authorization: Bearer <idToken>` on every API call.
- **Key Flows:**
  - `LandingPage.jsx`, `Login.jsx`, `Register.jsx` — Onboarding and auth modal with Sign In / Sign Up switching.
  - `Dashboard.jsx` — Live KPIs, active group card (`GroupCard.jsx`), join-by-invite-code form, upcoming milestones, and recent activity.
  - `GroupDetail.jsx` — Group banner & countdown, QR invite (`InviteCode.jsx`), member/Co-Admin management (`MemberList.jsx`), exclusion rules, wishlist progress bar, draw trigger, late dropout handling, and announcements.
  - `WishlistForm.jsx` — Product links, `MUST_HAVE`/`SURPRISE` priority, likes/dislikes/hobbies/colors, already-owned items, and **private Shipping City + Delivery Note** for friends in different cities.
  - `MySecretSanta.jsx` & `GiftReveal.jsx` — 4-stage reveal animation (gift box → 3-2-1 countdown → scratch foil canvas → confetti), unlocked wishlist + private shipping info, 1-click **Ask AI Agent for Match**, and 4-step `GiftTracker.jsx`.
  - `GiftAssistant.jsx` — Conversational AI Gift Agent that tracks relationship, occasion, interests, and budget across messages and returns trending Indian gifts with Amazon.in & Flipkart search links.
  - `AnonymousChat.jsx` & `MessageBubble.jsx` — Two-sided anonymous Santa ↔ Receiver chat with distinct left/right speech bubbles and live unread badge count.
  - `AdminDashboard.jsx` — Privacy-masked platform analytics and safety overview (never exposes pairings or private wishlists).

### 2. Backend (`backend/`)
- **Infrastructure as Code:** AWS SAM (`backend/template.yaml`) defining 12 Python 3.13 Lambda functions, `SecretSantaTable` (DynamoDB), `UserPool` + `UserPoolClient` (Cognito), and `SantaApi` (API Gateway REST API with `CognitoAuthorizer` and CORS `GatewayResponses` for `DEFAULT_4XX` / `DEFAULT_5XX`).
- **Shared Modules (`backend/src/common/`):**
  - `auth.py` — Extracts user ID strictly from Cognito JWT `sub` claim (never trusts `?user_id=` query parameters) plus `is_group_admin()`.
  - `database.py` — Lazy `boto3.resource("dynamodb")` table helper so imports work safely in any environment/test.
  - `response.py` — Standardized JSON response builder with CORS headers.

## Algorithms & Privacy Design

### Conflict-Free Draw (`draw/run_draw.py` & `utils/santaLogic.js`)
- Requires at least **3 members** (0, 1, or 2 members safely return `None`/`409`).
- Uses randomized **backtracking** (`solve_pairing`) ensuring:
  - Every member gives to exactly one member and receives from exactly one member.
  - No self-gifting (`giver != receiver`).
  - All custom exclusions are respected.
- Each assignment is saved independently under `PK: GROUP#<id>`, `SK: MATCH#<giver_id>`.

### Late Dropout Repair Without Revealing Matches (`draw/handle_dropout.py`)
When member `D` drops out **after** the draw:
1. **`DIRECT_PATCH` (1 change):** If `A → D → B` and `A → B` is allowed by exclusions, rewire `A → B`. Every other match stays untouched.
2. **`MINIMAL_SWAP` (2 changes):** If `A → B` violates self-match or an exclusion, find one existing pair `(x → y)` where `A → y` and `x → B` are both valid and swap only those two edges.
3. **`SAFE_REDRAW` (fallback):** If neither 1-change nor 2-change patch is possible, run `solve_pairing()` over the remaining members.
- Conflict checks happen **before** any DynamoDB deletion so a `409` error never leaves partial state.
- The API response **never returns any `giver → receiver` pair** — only `{ strategy, reassigned_count, unchanged_count, remaining_members }`.

### 3-Tier AI Gift Engine (`gifts/suggest_gifts.py`)
1. **Strands Agents** (when bundled in a Linux Lambda layer/container).
2. **Amazon Bedrock (`amazon.nova-lite-v1:0`)** directly via built-in `boto3` (`bedrock-runtime.converse()`), requiring zero extra pip dependencies on Lambda.
3. **Curated Trending Catalog Fallback** keyed by relationship (`girlfriend`, `boyfriend`, `mom`, `dad`, `sister`, `brother`, `friend`, `relative`).
