# ZunoTech Innovation Challenge – REST API Documentation

Base URL (Production): `https://hackathon.zunotechsoftware.com/api`  
Base URL (Local Development): `http://localhost:5000/api`

All authenticated endpoints use `Authorization: Bearer <token>`. Participant tokens and Admin tokens are signed with separate JWT secrets and cannot be used across portals.

---

## 1. Public Endpoints

### `GET /api/health`
Health check returning `{ "status": "ok", "service": "zunotech-hackathon-api" }`.

### `GET /api/public/config`
Returns organizer-configured public site data:
- `branding` (company name, event title, domain)
- `registration` (fee in INR, team size bounds, open/closed status)
- `prizePool` (headline, disclosure, published `distributions`)
- `rounds` (schedule, deadlines, `isSubmissionOpen`, `allowResubmission`, `scoringWeights`)
- `faqs`, `contact`, `policies`

---

## 2. Authentication

### `POST /api/auth/participant/login`
Body: `{ "identifier": "<leader_email_or_registration_code>", "password": "<password>" }`  
Requires verified `paid` registration status. Returns `{ data: { token, participant } }`.

### `POST /api/auth/admin/login`
Body: `{ "email": "<admin_email>", "password": "<password>" }`  
Returns `{ data: { token, admin } }`.

---

## 3. Team Registration & Razorpay Payment

### `POST /api/registrations/create-order`
Validates team details, 0–4 additional members (unique emails within team), and idea information; prevents duplicate confirmed registrations; stores/updates draft in MySQL transaction; creates a Razorpay order for the authoritative server-configured ₹500 fee (`50000` paise).

Returns `{ data: { registrationDraftId, razorpayOrderId, razorpayKeyId, amountPaise, currency } }`.

### `POST /api/registrations/verify-payment`
Body: `{ "registrationDraftId", "razorpay_order_id", "razorpay_payment_id", "razorpay_signature" }`  
Performs constant-time HMAC-SHA256 verification. On success, atomically marks payment `captured`, marks registration `paid`, generates unique `ZTIC-YYYY-XXXXXX` registration ID, sends confirmation email, and returns participant JWT. Idempotent on duplicate callbacks.

### `POST /api/registrations/payment-failed`
Body: `{ "razorpay_order_id", "reason" }`  
Records failed payment attempt if the registration is not already confirmed.

### `POST /api/webhooks/razorpay`
Raw JSON body verified via `x-razorpay-signature` HMAC-SHA256 using `RAZORPAY_WEBHOOK_SECRET`. Handles `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`, and `refund.created` idempotently.

---

## 4. Participant Dashboard (`Bearer <participant_token>`)

### `GET /api/participant/dashboard`
Returns registration status, team roster, project summary, latest payment record, round schedules, existing submissions, evaluation decisions, and published announcements.

### `POST /api/participant/submissions/:roundNumber`
`multipart/form-data` accepting `file` (`.ppt`, `.pptx`, `.pdf` for R1/R3; `.pdf`, `.ppt`, `.pptx`, `.doc`, `.docx`, `.zip` for R2; max 20 MB, validated by extension + magic bytes), `demoUrl`, `githubUrl`, `notes`, `businessSummary`. Enforces round eligibility, active submission window, deadline, and resubmission rules.

### `GET /api/participant/submissions/:submissionId/download`
Streams or returns signed cloud URL for the participant's own uploaded file.

---

## 5. Admin Dashboard (`Bearer <admin_token>`)

- `GET /api/admin/overview` — Team/participant counts and separated gross vs. net financial summary (`grossRegistrationValueInr`, `totalCollectedRevenueInr`, `totalRefundsInr`, `totalGatewayFeesInr`, `totalOtherExpensesInr`, `netEventBalanceInr`).
- `GET /api/admin/registrations` — Search/filter by `search`, `college`, `location`, `paymentStatus`, `round`.
- `GET /api/admin/registrations/export/csv` — Downloads CSV of all registrations.
- `GET /api/admin/registrations/:id` — Full registration, members, payments, and submissions detail.
- `PATCH /api/admin/registrations/:id/stage` — Update `currentRound` and `stageStatus`.
- `GET /api/admin/submissions` — List all submissions with evaluation records.
- `GET /api/admin/submissions/:submissionId/download` — Authenticated secure file download.
- `POST /api/admin/evaluations` — Save per-criterion scores, reviewer comments, and decision (`pending`, `shortlisted`, `rejected`, `winner`).
- `GET /api/admin/payments` & `PATCH /api/admin/payments/:id` — Inspect payments and adjust gateway fee / refund records.
- `GET /api/admin/rounds` & `PUT /api/admin/rounds/:roundNumber` — Configure dates, deadlines, open/close toggles, resubmission, and scoring weights.
- `GET / POST / DELETE /api/admin/announcements` — Manage participant announcements.
- `GET / POST / DELETE /api/admin/prizes` — Configure prize distribution breakdown.
- `GET / POST / DELETE /api/admin/expenses` — Manage manual event expenses.
- `GET /api/admin/settings` & `PUT /api/admin/settings/:key` — Configure `faqs`, `contact`, `prizePool`, `registration`, and `policies`.

