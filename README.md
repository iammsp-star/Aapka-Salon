# Aapka Salon — Bas 2 log aur 💈

Mobile-first, multi-role Salon & Barbershop Management PWA for Indian salons.
Built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Lucide + Recharts**.

## 🔗 Demo

**Live demo:** https://iammsp-star.github.io/Aapka-Salon/

> Source repo: https://github.com/iammsp-star/Aapka-Salon
> The demo is a static build deployed to GitHub Pages (`gh-pages` branch).
> To redeploy: `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Aapka-Salon next build`, copy `out/` to `gh-pages`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
# or
npm run build && npm start
```

## Demo flow

1. Login screen (Screen 11): enter any 10-digit phone, pick a role, OTP = **1234**.
2. Use the **Role Switcher pill** at the top to jump between
   `Customer · Reception · Staff · Malik` at any time.
3. Toggle **Hinglish / English** from the same top bar.

All data is in-memory shared state, so cross-screen updates are live:
- Walk-in added (Reception) → appears in Customer Live Queue & Staff queue.
- Service completed (Staff/Reception) → becomes billable in Billing.
- Bill paid (Billing) → updates Owner Revenue + Staff Commission instantly.
- 1-person-ahead → auto fires a WhatsApp alert in the Live Queue.

## 11 Screens

| # | Role | Screen |
|---|------|--------|
| 11 | Auth | Unified Role-Based Login (OTP 1234) |
| 1 | Customer | Slot Booking |
| 2 | Customer | Live Queue Tracker |
| 3 | Customer | Smart Retention Reminder (home) |
| 4 | Reception | Today's Master Schedule |
| 5 | Reception | 10-Second Walk-in Entry |
| 6 | Reception | One-Tap Billing & UPI (dynamic QR) |
| 7 | Staff | Stylist Daily Queue |
| 8 | Staff | Customer Style History |
| 9 | Owner | Daily Revenue & Analytics (Recharts) |
| 10 | Owner | Automated Staff Commission |

## Notes

- WhatsApp / UPI / cron are **simulated** (preview bubbles + logs) — wire to
  Twilio / WhatsApp Business API and a UPI PSP in production.
- `src/lib/seed.ts` holds realistic Indian salon seed data; dates are relative to today.
- Reset demo anytime from Owner → Settings → "Demo reset karo".