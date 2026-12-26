# SubPulse REST API Reference (Module 03)

Base URL (local): `http://localhost:4000`

All responses follow a consistent JSON envelope:

- **Success:** `{ "success": true, "data": { ... } }`
- **Error:** `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errors` is included on `400` validation failures)

Protected endpoints expect a JWT Bearer token header:

```http
Authorization: Bearer <token>
```

---

## Health

### `GET /api/health`
Performs a live PostgreSQL probe (`SELECT 1`). Returns `503` if the database is unreachable.

- **Auth Required:** No
- **Success (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "service": "subpulse-api",
    "module": "03",
    "status": "ok",
    "db": "connected",
    "timestamp": "2026-12-26T06:00:00.000Z"
  }
}
```
- **Degraded (`503 Service Unavailable`):**
```json
{
  "success": false,
  "message": "Database connection unavailable",
  "data": {
    "service": "subpulse-api",
    "module": "03",
    "status": "degraded",
    "db": "disconnected",
    "timestamp": "2026-12-26T06:00:00.000Z"
  }
}
```

---

## Authentication (`/api/auth`)

### `POST /api/auth/register`
Creates a new user account, hashes the password with `bcryptjs`, seeds 6 starter INR subscriptions (when `SEED_NEW_USERS=true`), and returns a signed JWT.

- **Auth Required:** No
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Aarav Mehta",
  "email": "aarav@studio.in",
  "password": "StrongPassword123"
}
```
  - `name`: string, 2–80 chars
  - `email`: valid email, normalized to lowercase
  - `password`: string, 8–128 chars
- **Success (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "token": "<jwt-token>",
    "user": {
      "id": "usr_...",
      "name": "Aarav Mehta",
      "email": "aarav@studio.in",
      "createdAt": "2026-12-24T10:45:00.000Z"
    }
  }
}
```
- **Errors:**
  - `400 Bad Request` — Validation failed (`errors[]`)
  - `409 Conflict` — An account with this email already exists

### `POST /api/auth/login`
Authenticates an existing user and returns a signed JWT.

- **Auth Required:** No
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "aarav@studio.in",
  "password": "StrongPassword123"
}
```
- **Success (`200 OK`):** Same payload shape as `register`.
- **Errors:**
  - `400 Bad Request` — Validation failed (`errors[]`)
  - `401 Unauthorized` — Invalid email or password

### `GET /api/auth/me`
Verifies the active Bearer token and returns the authenticated user's public profile.

- **Auth Required:** Yes (`Authorization: Bearer <token>`)
- **Success (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_...",
      "name": "Aarav Mehta",
      "email": "aarav@studio.in",
      "createdAt": "2026-12-24T10:45:00.000Z"
    }
  }
}
```
- **Errors:**
  - `401 Unauthorized` — Missing, malformed, invalid, or expired token

---

## Subscriptions (`/api/subscriptions`)

All subscription endpoints require authentication and are scoped strictly to the authenticated user (`req.user.id`).

### Subscription Object Schema
| Field | Type | Constraints |
|---|---|---|
| `name` | `string` | Required, 2–80 chars |
| `description` | `string` | Optional, max 200 chars |
| `cost` | `number` | Required, positive finite INR amount (`> 0`, `≤ 10,000,000`) |
| `billingCycle` | `'monthly' \| 'yearly'` | Required |
| `category` | `'AI Tools' \| 'Hosting & Cloud' \| 'Design' \| 'Productivity' \| 'Other'` | Required |
| `nextRenewalDate` | `string` | Required, valid calendar date `YYYY-MM-DD` |
| `status` | `'active' \| 'paused' \| 'cancelled'` | Optional on create (defaults to `'active'`) |

### `GET /api/subscriptions`
Returns all subscriptions owned by the logged-in user (newest first).

- **Auth Required:** Yes
- **Success (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "subscriptions": [
      {
        "id": "sub_...",
        "userId": "usr_...",
        "name": "Vercel Pro",
        "description": "Client staging previews & production edge hosting",
        "cost": 1680,
        "billingCycle": "monthly",
        "category": "Hosting & Cloud",
        "nextRenewalDate": "2026-12-27",
        "status": "active",
        "createdAt": "2026-12-24T10:45:00.000Z",
        "updatedAt": "2026-12-24T10:45:00.000Z"
      }
    ]
  }
}
```
- **Errors:** `401 Unauthorized`

### `GET /api/subscriptions/:id`
Returns a single subscription owned by the authenticated user.

- **Auth Required:** Yes
- **Success (`200 OK`):** `{ "success": true, "data": { "subscription": { ... } } }`
- **Errors:**
  - `401 Unauthorized`
  - `404 Not Found` — Not found or belongs to another user

### `POST /api/subscriptions`
Validates and creates a new subscription entry for the authenticated user.

- **Auth Required:** Yes
- **Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Figma Professional",
  "description": "Product design seat",
  "cost": 1200,
  "billingCycle": "monthly",
  "category": "Design",
  "nextRenewalDate": "2027-01-15",
  "status": "active"
}
```
- **Success (`201 Created`):** `{ "success": true, "data": { "subscription": { ... } } }`
- **Errors:**
  - `400 Bad Request` — Validation failed (`errors[]`)
  - `401 Unauthorized`

### `PATCH /api/subscriptions/:id`
Partially updates one or more fields (e.g., pausing/resuming via `status`, updating `cost`, or editing `description`).

- **Auth Required:** Yes
- **Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body (at least 1 field required):**
```json
{
  "status": "paused"
}
```
- **Success (`200 OK`):** `{ "success": true, "data": { "subscription": { ... } } }`
- **Errors:**
  - `400 Bad Request` — Invalid field or empty update body
  - `401 Unauthorized`
  - `404 Not Found` — Not found or belongs to another user

### `DELETE /api/subscriptions/:id`
Deletes a subscription owned by the authenticated user.

- **Auth Required:** Yes
- **Success (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "id": "sub_...",
    "deleted": true
  }
}
```
- **Errors:**
  - `401 Unauthorized`
  - `404 Not Found` — Not found or belongs to another user

---

## Standard Error Format (`400` Example)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "cost",
      "message": "Cost must be greater than ₹0."
    }
  ]
}
```

## Database Schema (PostgreSQL)

All IDs are UUIDs generated by PostgreSQL (`gen_random_uuid()`). Every subscription query is parameterized (`$1`, `$2`, …) and scoped with `WHERE id = $1 AND user_id = $2`. Deleting a user cascades to their subscriptions (`ON DELETE CASCADE`).

See [`server/db/schema.sql`](./server/db/schema.sql) for the full DDL.

- **`users`**: `id` (UUID PK), `name`, `email` (UNIQUE), `password_hash`, `created_at`
- **`subscriptions`**: `id` (UUID PK), `user_id` (UUID FK → `users.id`), `name`, `description`, `cost` (`NUMERIC(10,2)`, `CHECK >= 0`), `billing_cycle`, `category`, `status`, `next_renewal_date` (`DATE`), `created_at`, `updated_at`
- **Index**: `idx_subscriptions_user_id` on `subscriptions(user_id)`

---

## Error Status Reference
| Status | Meaning |
|---|---|
| `400` | Invalid JSON body, Zod schema validation error, or DB check constraint violation |
| `401` | Missing, malformed, invalid, or expired JWT Bearer token |
| `403` | Origin rejected by CORS policy |
| `404` | Route or user-owned subscription (including invalid UUID) not found |
| `409` | Duplicate email on registration (`23505`) |
| `500` | Unexpected internal server error |
| `503` | PostgreSQL connection unavailable |
