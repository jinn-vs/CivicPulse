# CivicPulse API Contract

Shared agreement between frontend and backend. **Do not change field names here
without telling the team**, otherwise the frontend and backend stop matching.

- Base URL (local): `http://localhost:5000/api`
- Auth: send the login token as a header `Authorization: Bearer <token>`
- Error shape (all routes): `{ "message": "...", "errors": { "field": "reason" } }`
  (`errors` is only present for form-validation failures.)

---

## Fundraising (organizer-reported only)

CivicPulse never collects or holds money. Every amount below is a figure the
**organizer typed in** and is **not verified** by the platform. The UI must label
totals as "organizer-reported."

The fundraising **goal** is stored on the initiative. **Contributions** and
**expenses** are separate records. All amounts are in **PKR**.

### GET `/initiatives/:id/fundraising`  — public (transparency)
Returns the goal, records and computed totals.

```json
{
  "enabled": true,
  "goal": {
    "enabled": true,
    "targetAmount": 25000,
    "purpose": "Gloves, bags and a small truck for the canal clean-up",
    "costBreakdown": "Gloves 5000, bags 3000, truck 17000",
    "startDate": "2026-12-20T00:00:00.000Z",
    "endDate": null,
    "status": "open"
  },
  "contributions": [
    { "id": "...", "amount": 5000, "date": "...", "note": "", "donor": "Ali Raza", "createdAt": "..." },
    { "id": "...", "amount": 2000, "date": "...", "note": "zakat", "donor": "Anonymous", "createdAt": "..." }
  ],
  "expenses": [
    { "id": "...", "amount": 3000, "purpose": "Garbage bags", "date": "...", "receiptImage": "", "createdAt": "..." }
  ],
  "totals": { "collected": 7000, "spent": 3000, "remainingToTarget": 18000, "balance": 4000 }
}
```
When no goal is set yet: `enabled` is `false`, `goal` is `null`, lists are empty, totals are `0`.
A donor who chose anonymous is returned as `"donor": "Anonymous"` (the name is never sent).

### PUT `/initiatives/:id/fundraising`  — organizer only
Create or update the goal.
Body: `targetAmount` (required, > 0), `purpose` (required, 3–500 chars),
`costBreakdown` (optional, ≤1000), `startDate` (optional), `endDate` (optional),
`status` (optional, `"open"` | `"closed"`).
Returns: `{ "fundraising": { ...goal } }`

### POST `/initiatives/:id/contributions`  — organizer only
Body: `amount` (required, > 0), `date` (optional), `note` (optional, ≤300),
`donorDisplay` (optional, `"name"` | `"anonymous"`, default `"name"`),
`donorName` (optional, ≤60; ignored when anonymous).
Returns: `{ "contribution": { ... } }` (201)

### DELETE `/initiatives/:id/contributions/:contributionId`  — organizer only
Returns: `{ "message": "Contribution record deleted" }`

### POST `/initiatives/:id/expenses`  — organizer only
Body: `amount` (required, > 0), `purpose` (required, 3–300),
`date` (optional), `receiptImage` (optional http/https link, ≤500).
Returns: `{ "expense": { ... } }` (201)

### DELETE `/initiatives/:id/expenses/:expenseId`  — organizer only
Returns: `{ "message": "Expense record deleted" }`

---

## Reporting (any logged-in user)

### POST `/reports`  — needs login
Report a suspicious item.
Body: `targetType` (`"initiative"` | `"user"` | `"message"` | `"fundraising"`),
`targetId` (the id of that item; for `fundraising` it is the initiative id),
`reason` (`"spam"` | `"scam"` | `"inappropriate"` | `"harassment"` | `"misinformation"` | `"other"`),
`details` (optional, ≤1000).
Rules: you cannot report yourself; a second **pending** report on the same item returns `409`.
Returns: `{ "report": { ... }, "message": "..." }` (201)

### GET `/reports/mine`  — needs login  (the "Report Status" page)
Returns the caller's own reports: `{ "reports": [ { targetType, reason, status, createdAt } ] }`

---

## Admin (role = admin only)

All admin routes require a logged-in admin. A non-admin gets `403`.

### GET `/admin/stats`
`{ "stats": { "users", "initiatives", "activeInitiatives", "volunteers", "pendingReports" } }`

### GET `/admin/reports?status=&page=&limit=`
`status` optional (`pending` | `reviewed` | `resolved` | `rejected`). Paginated like the initiatives list.
Returns `{ reports, page, totalPages, total }`; each report populates `reporter` (name, city).

### PATCH `/admin/reports/:id`
Body: `decision` (`"reviewed"` | `"resolved"` | `"rejected"`), `note` (optional).
Returns `{ "report": { ... } }`

### PATCH `/admin/initiatives/:id/visibility`
Body: `hide` (boolean). Hides or unhides an initiative. Returns `{ message, isHidden }`

### PATCH `/admin/users/:id/status`
Body: `suspend` (boolean). Cannot target yourself or another admin. Returns `{ message, status }`

_Every admin visibility/status/report action is written to the AdminAction audit log._

---

_More modules (Auth, Initiatives, Volunteers, Discussion, Progress, Notifications) to be documented as they are finalized._
