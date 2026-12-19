# 🎄 Secret Santa, Sorted (`TROPICAL`)

> **Built for WeMakeDevs × AWS Winter Hacks** — Run a Christmas gift exchange for friends in different cities with budgets, private wishlists, conflict-free pairings, **privacy-safe late dropout repair**, anonymous chat, gift tracking, and AI-powered trending gift ideas.

## ✨ Key Features
- **Groups, QR Invites & Budgets:** Create `PRIVATE` or `PUBLIC` groups with a budget (₹), exchange date, live countdown, copyable 6-char invite code, QR code, and auto-join `/?join=CODE` link.
- **Private Wishlists + Shipping Info:** Product links, `MUST_HAVE` / `SURPRISE` tags, likes/dislikes/hobbies/colors, already-owned items, and **private Shipping City + Delivery Note** revealed only to the assigned Santa.
- **Conflict-Free Pairing Draw:** Randomized backtracking solver enforces no self-gifting and custom exclusion rules (safely handles `< 3` members and impossible constraints).
- **Late Dropout Repair (The Hard Part!):** When a member drops out **after** the draw, `handle_dropout.py` repairs only the affected link (`DIRECT_PATCH` → `MINIMAL_SWAP` → `SAFE_REDRAW`) **without revealing any assignments**.
- **Strict Privacy & Auth:** Amazon Cognito JWT (`sub` claim only — `?user_id=` spoofing blocked), Admin/Co-Admin role checks, and `GatewayResponses` CORS headers.
- **Interactive Reveal:** Animated gift box → 3-2-1 countdown → scratch-off canvas → confetti celebration.
- **Conversational AI Gift Agent:** Explain your situation (girlfriend, boyfriend, mom, dad, sister, brother, friend, relative, occasion, budget) and get trending gift picks with Amazon.in & Flipkart links. Backed by **Strands Agents → Amazon Bedrock (`amazon.nova-lite-v1:0`) → curated fallback**.
- **Anonymous Santa Chat, Gift Tracker & Live Notifications:** Two-sided left/right chat with unread counter, 4-step tracker (`Deciding → Bought → Wrapped → Delivered`), and live activity feed.
- **Lucent Glass UI:** Stretchy pill navigation (`LucentNav`), optional UI click tones, `AdminDashboard`, and extra tabs (`Explore`, `Tracker`, `Missions`, `Memories`, `Profile`, `Help`).

## 🛠️ AWS Tech Stack
- **AWS Amplify** — Frontend hosting (`amplify.yml`) & `aws-amplify` Auth SDK
- **Amazon Cognito** — User Pool, Web Client, JWT Authorizer
- **Amazon API Gateway** — REST API with CORS & `GatewayResponses`
- **AWS Lambda** — 12 Python 3.13 serverless handlers (AWS SAM)
- **Amazon DynamoDB** — Single-table design (`SecretSantaTable` + `InviteCodeIndex` GSI)
- **Amazon Bedrock / Strands Agents** — AI Gift Recommendations

## 📁 Project Structure
```text
TROPICAL/
├── amplify.yml                   # AWS Amplify build config
├── backend/
│   ├── template.yaml             # SAM template (Cognito, DynamoDB, API GW, 12 Lambdas)
│   ├── requirements.txt          # Full deps (local/container Strands usage)
│   └── src/
│       ├── groups/               # create_group, join_group, update_group, delete_group
│       ├── draw/                 # run_draw, validate_draw, get_my_match, handle_dropout
│       ├── wishlist/             # create_wishlist, update_wishlist
│       ├── gifts/                # suggest_gifts, save_gift, gift_tracking
│       ├── chat/                 # send_message, get_messages
│       ├── notifications/        # send_notification
│       └── common/               # auth, database, response
├── frontend/
│   ├── src/
│   │   ├── components/           # common, dashboard, group, gifts, chat
│   │   ├── pages/                # LandingPage, Login, Register, Dashboard, GroupDetail, ...
│   │   ├── services/             # api.js, auth.js (Cognito + local), notifications.js
│   │   ├── styles/               # lucent.css
│   │   └── utils/                # santaLogic.js, uiSound.js
│   ├── .env.example
│   └── package.json
└── docs/
    ├── architecture.md           # System diagram, algorithms & privacy design
    ├── api-documentation.md      # All 12 REST API endpoints
    └── database-schema.md        # DynamoDB single-table & GSI schema
```

## 🚀 Run Locally (Demo Mode)
Runs cleanly out-of-the-box using `localStorage` when AWS env vars aren't set:
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173/**.

## ☁️ Deploy to AWS

### 1. Backend (AWS SAM)
```powershell
aws login   # select us-east-1
cd backend
sam build
sam deploy --guided
```
Save the 3 CloudFormation **Outputs**: `ApiUrl`, `UserPoolId`, `UserPoolClientId`.

### 2. Frontend Env (Local connected to AWS)
Copy `frontend/.env.example` → `frontend/.env` and fill in the 3 values:
```env
VITE_API_URL=<ApiUrl>
VITE_USER_POOL_ID=<UserPoolId>
VITE_USER_POOL_CLIENT_ID=<UserPoolClientId>
```

### 3. Frontend Hosting (AWS Amplify)
1. Open **AWS Amplify** → **Create new app** → connect GitHub repo `Sanjeev2910/TROPICAL` (`main`).
2. `amplify.yml` is auto-detected (`appRoot: frontend`, output: `dist`).
3. Add the same 3 `VITE_*` variables in **Environment variables** → **Save and deploy**.

## 📚 Documentation
- [Architecture & Algorithms](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [DynamoDB Schema](docs/database-schema.md)
