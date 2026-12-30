# MySLP frontend

React 19 + Vite 8 app for MySLP (Shangri-La Power). It talks to the backend only through the API gateway.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build into dist/
npm run preview    # serve the build on http://localhost:3000
```

The gateway URL is set in `.env`: `VITE_API_URL=http://localhost:8080`.

Sign in as the seeded admin (`admin@myslp.shangri-la`, password set in the untracked `myslp/database/private/seed.sql`) to see the admin dashboard,
or register a new customer.

## Structure

- `src/api/` – axios client (adds the JWT, handles 401) and one file per backend service
- `src/context/AuthContext.jsx` – logged-in user + token, `refreshUser()` re-reads credit from `/api/auth/me`
- `src/hooks/useApi.js` – load data on mount with loading / error state
- `src/utils/format.js` – money, kWh, dates, error messages
- `src/Components/Common/` – StatCard, Alert, Field, DataTable, StatusBadge, BarChart (Chart.js)
- `src/Components/Layout/` – top nav, dashboard tabs, customer header, role-protected routes
- `src/Components/Auth/`, `Home/`, `Dashboard/CustomerDashboard/`, `Dashboard/AdminDashboard/` – pages
- `src/index.css` – design tokens from Figma and shared components; `src/css/layout.css` – page layout
- Responsive breakpoints at 1100px, 900px, 768px and 480px

## Coursework features

- "Remember my email address" on sign in is stored in a cookie (`myslp_remembered_email`, 30 days)
- Usage charts (customer overview) and statistics charts (admin) use Chart.js
- Top up: type the 10-character ESSV code, scan the QR code with the camera, or upload a photo of it (html5-qrcode)
- Error / empty / success states: invalid login, duplicate email, passwords not matching, reading lower than
  the previous one, voucher not found / already redeemed, not enough credit, tariff validation

## Backend endpoints the frontend calls

All requests go to `VITE_API_URL` with `Authorization: Bearer <token>`. Errors are read from `{ "error": "..." }`
(or `message`).

### Already in the backend

| Method | Path | Used by |
|---|---|---|
| POST | `/api/auth/login` | Sign in → `AuthResponse` (token, id, email, fullName, address, propertyType, role, energyCredit) |
| POST | `/api/auth/register` | Register (also sends `postcode`) |
| GET | `/api/auth/me` | Refresh credit after paying / top up |
| GET, POST | `/api/customer/meter-readings` | Submit readings, history |
| GET | `/api/customer/bills` | Overview, Bills |
| POST | `/api/customer/bills/{id}/pay` | Pay from credit |
| POST | `/api/customer/vouchers/redeem` | `{ voucherCode }` |
| GET | `/api/customer/payments` | History |
| GET | `/api/customer/tariff/current` | Overview |

### Needed (not in the backend yet)

| Method | Path | Response |
|---|---|---|
| GET | `/rest/council_tax_check?postcode=LE1 7RH&address=...` | `{ postcode, band }` |
| GET | `/api/admin/statistics` | `{ customers, meterReadings, bills, unpaidBills, totalBilled, totalPaid, outstanding, customersWithOutstanding, totalCredit, voucherCredit, avgElectricityPerDay, avgGasPerDay, byMonth: [{ month: "2026-10", day, night, gas }], byBand: [{ band, electricity, gas }], byPropertyType: [{ propertyType, customers, electricity, gas, billed }] }` |
| GET | `/api/admin/tariffs` | `[TariffResponse + createdByEmail]` |
| POST | `/api/admin/tariffs` | body `{ daytimeElectricityPrice, nighttimeElectricityPrice, gasPrice, standingCharge }` → `TariffResponse` |
| GET | `/api/admin/customers` | `[{ id, fullName, email, postcode, councilTaxBand, propertyType, energyCredit, billCount, unpaidTotal }]` |
| GET | `/api/admin/customers/{id}` | `{ customer: { …, address, createdAt }, readings: [...], bills: [...], payments: [...] }` |
| GET | `/api/admin/bills` | `[BillResponse + customerName, customerEmail]` |
| GET | `/api/admin/meter-readings` | `[MeterReadingResponse + customerName, customerEmail]` |
| GET | `/api/admin/payments` | `[PaymentResponse + customerName, customerEmail]` |

Other backend changes the screens rely on:

- `RegisterRequest` / `User` need a `postcode` field; `AuthResponse` should return `postcode` and `councilTaxBand`
  (the overview shows the band; if it is missing the frontend asks `/rest/council_tax_check`).
- Errors should say what went wrong, e.g. "Email already registered", "Voucher already redeemed",
  "Voucher not found", "Insufficient credit" – the frontend matches these words to show the right message.
- Login with wrong details should return 400 or 401.
