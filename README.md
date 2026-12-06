# 💳 Workiz Payments

A small React Native app that a field technician uses to collect card and check payments, backed by a Node.js + Redis server.

|                                                  |                                                                                                                                                                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📱 **Android APK**                               | [Install from Expo](https://expo.dev/accounts/yenesew7/projects/workiz-payments/builds/6fbce2ae-897e-44c1-8ae4-0e63503f5b38) · [Download from GitHub Releases](https://github.com/solomon-asmr/workiz-payments/releases/latest) |
| 🌐 **API (Railway)**                             | https://workiz-payments-production.up.railway.app — health check: [/health](https://workiz-payments-production.up.railway.app/health)                                                                                           |
| [Watch on YouTube](https://youtu.be/cnybyAsycC8) |
| 🔑 **Login**                                     | `tech@workiz.com` / `Workiz123!`                                                                                                                                                                                                |

---

## Features

| Requirement                                                   | How it's done                                                                                                                                                                                                                   |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login checked by the server, session survives restart, logout | Random session token stored in Redis (30-day TTL) and on the phone in encrypted storage (`expo-secure-store`). On start the app validates it with `GET /auth/me`. Logout deletes the session on the server.                     |
| Home: statistics + latest payments                            | Dashboard with a Today / 7 days / 30 days picker: amount collected, number of payments, average, success rate, card vs check split, a 7-day bar chart, a "Needs attention" card for failed payments, and the 5 latest payments. |
| Add Payment from any screen                                   | Floating yellow **+** button on every tab opens the flow as a modal.                                                                                                                                                            |
| Credit card: scan or manual                                   | Real camera (`expo-camera`) or manual entry with live formatting and brand detection.                                                                                                                                           |
| Check: scan only                                              | No manual entry form. After a scan the technician reviews the extracted routing, account and check numbers, and can fix a misread digit (flagged as _edited manually_) or rescan.                                               |
| Validation on client **and** server                           | One shared rules file used by both (see [Validation rules](#validation-rules)).                                                                                                                                                 |
| OCR real or mocked behind an interface                        | `OcrService` interface with a `MockOcrService` implementation (see [OCR](#ocr)).                                                                                                                                                |
| Home updates right away after a payment                       | React Query cache invalidation after every payment attempt.                                                                                                                                                                     |
| Payment reports                                               | Filter by date range (presets or custom from/to), method and status, with totals.                                                                                                                                               |
| Server re-validates, simulates latency and errors             | Every field re-validated with Zod + the shared rules. Random latency, random declines, and random "lost responses".                                                                                                             |
| No duplicate payments on retry                                | Idempotency keys stored in Redis (see [Duplicate protection](#duplicate-protection)).                                                                                                                                           |
| Never stores a full card number or CVV                        | Only brand + last 4 + expiry are stored. The CVV is discarded after validation.                                                                                                                                                 |

---

## Architecture

```
┌───────────────────── Mobile (Expo / React Native, TypeScript) ─────────────────────┐
│  Screens (Expo Router)  →  hooks (React Query)  →  api/ (one fetch client)          │
│  AuthProvider (session) · AddPaymentProvider (payment draft) · OcrService (mocked)  │
│  shared/validation.ts (same rules as the server)                                    │
└──────────────────────────────────────┬──────────────────────────────────────────────┘
                                       │ HTTPS · Bearer token · Idempotency-Key
┌──────────────────────────────────────▼──────────────────────────────────────────────┐
│  Server (Node.js · Express · TypeScript) on Railway                                 │
│  routes (HTTP + Zod)  →  service (business rules)  →  repository (the only Redis code)│
└──────────────────────────────────────┬──────────────────────────────────────────────┘
                                       │ Railway private network
                                ┌──────▼──────┐
                                │    Redis    │
                                └─────────────┘
```

### Data flow: collecting a payment

1. The technician enters the amount and customer, picks a method, scans or types the details. Each screen validates with the shared rules.
2. On **Charge**, the app sends `POST /payments` with an `Idempotency-Key` (a UUID created for this payment and reused on every retry).
3. The server validates every field again, then checks Redis for the key:
   - seen and finished → returns the original payment (no second charge)
   - being processed → `409`
   - new → claims the key and processes the payment
4. The server waits (simulated latency), decides the outcome (simulated), stores the payment **without** the full card number or CVV, and answers.
5. Whatever the outcome, the app invalidates every `["payments", …]` query, so Home and Reports refetch immediately.

### Repository structure

```
workiz-payments/
├── shared/
│   ├── validation.ts        ← source of truth for all validation rules
│   └── sync.mjs             ← copies it into server/ and mobile/
├── server/
│   └── src/
│       ├── index.ts         ← app wiring, 404 + JSON error handler
│       ├── redis.ts         ← single Redis connection
│       ├── config.ts        ← simulation settings (env variables)
│       ├── auth/            ← login / me / logout + requireAuth middleware
│       ├── payments/        ← routes → service → repository, schema, types
│       ├── scripts/seed.ts  ← demo data
│       └── shared/          ← generated copy of shared/validation.ts
└── mobile/
    └── src/
        ├── app/             ← screens (Expo Router: file = route)
        │   ├── login.tsx
        │   └── (app)/       ← only reachable when logged in
        │       ├── (tabs)/  ← Home, Payments (reports) + the + button
        │       └── add-payment/  ← details → method → card | check → scan → review → success
        ├── api/             ← fetch client, endpoints, query keys
        ├── auth/            ← AuthProvider (session state)
        ├── features/add-payment/  ← flow context, shared flow layout
        ├── services/ocr/    ← OcrService interface + mock
        ├── components/      ← Button, Card, TextField, PaymentCard, Chip, …
        ├── hooks/ · utils/ · theme/
        └── shared/          ← generated copy of shared/validation.ts
```

---

## Backend

### API

All routes except `/health` and `/auth/login` require `Authorization: Bearer <token>`.

| Method | Path                                    | Description                                                                       |
| ------ | --------------------------------------- | --------------------------------------------------------------------------------- |
| GET    | `/health`                               | Server + Redis status                                                             |
| POST   | `/auth/login`                           | `{ email, password }` → `{ token, user }`                                         |
| GET    | `/auth/me`                              | Validates the saved session                                                       |
| POST   | `/auth/logout`                          | Deletes the session                                                               |
| POST   | `/payments`                             | Create a payment. Requires `Idempotency-Key: <uuid>`                              |
| GET    | `/payments?from&to&method&status&limit` | List, newest first, with totals                                                   |
| GET    | `/payments/stats?from&to&tz`            | Totals, average, success rate, by method, per day (in the technician's time zone) |

`POST /payments` responses:

| Status                            | Meaning                                                                                   |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| 201                               | Created                                                                                   |
| 200 + `Idempotent-Replayed: true` | Retry of a finished payment, original returned                                            |
| 400                               | Invalid input, with an error message per field                                            |
| 402                               | Declined (simulated). Saved as `failed`; retrying is allowed                              |
| 409                               | Same key is still being processed                                                         |
| 504                               | Simulated lost response. The payment **was** saved; retrying with the same key returns it |

### Redis data model

```
payment:{id}       → JSON of the payment
payments:by_time   → sorted set (score = createdAt) used for date-range queries
payments:seq       → counter for human-friendly payment numbers
idem:{key}         → "processing" or the finished payment (24h TTL)
session:{token}    → user email (30-day TTL)
```

Amounts are stored as integer **cents** to avoid floating-point errors.

### Duplicate protection

- The app creates one UUID per payment and reuses it on every retry. Editing the payment creates a new key.
- The server claims the key with `SET idem:{key} processing NX EX 60`. `NX` guarantees that only one of two simultaneous requests wins; `EX 60` releases it if the server crashes mid-payment.
- On success the result is stored under the key for 24 hours, so a retry gets the same payment back.
- On a decline the key is released, so the technician can try again.

### Simulation settings

| Variable                                    | Default    | Effect                                                       |
| ------------------------------------------- | ---------- | ------------------------------------------------------------ |
| `SIM_MIN_LATENCY_MS` / `SIM_MAX_LATENCY_MS` | 600 / 1800 | Random delay before answering                                |
| `SIM_FAIL_RATE`                             | 0.15       | Chance a payment is declined                                 |
| `SIM_LOST_RESPONSE_RATE`                    | 0.05       | Chance the payment is saved but the response is "lost" (504) |

Set `SIM_FAIL_RATE=1` or `SIM_LOST_RESPONSE_RATE=1` to force a scenario.

### What is stored

| Data           | Stored                       |
| -------------- | ---------------------------- |
| Card number    | Brand + last 4 only          |
| CVV            | Never                        |
| Expiry         | Yes                          |
| Routing number | Yes (public bank identifier) |
| Account number | Last 4 only                  |

---

## Validation rules

Defined once in `shared/validation.ts`, used by the app (instant feedback) and the server (security).

| Field          | Rules                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| Amount         | Up to 2 decimals, $1.00 – $50,000.00, stored in cents                                                |
| Customer       | 2–60 characters, letters from any language plus spaces, `.` `'` `-`                                  |
| Card number    | Supported brand (Visa, Mastercard, Amex, Discover), correct length for the brand, **Luhn checksum**  |
| Expiry         | `MM/YY`, month 01–12, not expired (valid through the end of the month), not more than 20 years ahead |
| CVV            | 3 digits, 4 for Amex                                                                                 |
| Routing number | 9 digits, valid Federal Reserve prefix, **ABA 3-7-1 checksum**                                       |
| Account number | 4–17 digits                                                                                          |
| Check number   | 1–10 digits, not zero                                                                                |

### Test data

|                    | Value                                 |
| ------------------ | ------------------------------------- |
| Visa               | `4242 4242 4242 4242`                 |
| Mastercard         | `5555 5555 5555 4444`                 |
| Amex (4-digit CVV) | `3782 822463 10005`                   |
| Discover           | `6011 1111 1111 1117`                 |
| Invalid (Luhn)     | `4242 4242 4242 4241`                 |
| Routing numbers    | `011000015`, `021000021`, `121000358` |

---

## Mobile

- **Navigation:** Expo Router. `Stack.Protected` shows either the login screen or the app based on the session, so no screen navigates manually after login or logout.
- **Server state:** TanStack React Query. Every payment query key starts with `"payments"`, so one `invalidateQueries` refreshes Home and Reports after a payment. Data also refreshes when the app returns to the foreground.
- **Session:** `AuthProvider` (React Context) plus `expo-secure-store`. A `401` anywhere logs the user out. If the phone is offline at startup, the technician stays logged in.
- **Add Payment flow:** the draft lives in `AddPaymentProvider`, inside the flow's layout, so it is discarded when the modal closes. Errors are explained in plain language with the right action (retry with the same key, try again, use another method, or edit details).
- **Keyboard:** `react-native-keyboard-controller` keeps the focused field and the action buttons above the keyboard on both iOS and Android.
- **Style:** Workiz colors (yellow `#FFD100`, slate `#3B4A54`), Poppins font, pill buttons, job-card style payment cards, green active tab. Design tokens live in `src/theme`.

### OCR

The camera is real; text recognition is **mocked** behind the `OcrService` interface (`mobile/src/services/ocr`). `MockOcrService` ignores the photo and returns realistic test data after a short delay. To show the correction flow, a check scan misreads one routing digit about 25% of the time; the routing checksum catches it.

To use real OCR, implement `OcrService` (for example with Google ML Kit text recognition in a development build) and change one line in `services/ocr/index.ts`.

---

## Running locally

**Requirements:** Node.js 24, a Redis URL, and Expo Go on a phone.

### Server

```bash
cd server
npm install
echo "REDIS_URL=redis://..." > .env
npm run dev          # http://localhost:3000
npm run seed         # optional: 45 demo payments over the last 14 days
npm run seed -- --reset   # delete all payments, then add demo payments
```

`server/requests.http` contains example requests for the VS Code REST Client extension.

### Mobile

```bash
cd mobile
npm install
# mobile/.env → EXPO_PUBLIC_API_URL=<server URL>
npx expo start
```

Scan the QR code with Expo Go. The APK is built with `eas build -p android --profile preview`.

### Changing a validation rule

Edit `shared/validation.ts`, then run `node shared/sync.mjs` to update the server and mobile copies.

---

## Notes and trade-offs

- **Demo data:** the payments shown in the video were created with `npm run seed` plus payments made in the app.
- **Shared code by copy:** the validation file is copied into each project so that Railway (which builds only `server/`) and Expo (which bundles only `mobile/`) stay independent. In a larger codebase I'd use npm workspaces with a shared package.
- **Filtering:** the server filters by date with a Redis sorted set, then by method and status in memory. This is fine for thousands of payments.
- **Runtime:** the server runs TypeScript directly with `tsx` to keep setup simple.

## What I'd do next

- Real on-device OCR (ML Kit) in a development build.
- Cursor-based pagination for reports (`useInfiniteQuery`), and per-method/status Redis indexes.
- Store a hash of the request body with each idempotency key, and reject reuse of a key with a different payload.
- Unit tests for the validation rules and the idempotency logic.
- Compile the server to JavaScript for production, add rate limiting on login, and remove Redis public access.
- An offline queue for payments taken without signal.
