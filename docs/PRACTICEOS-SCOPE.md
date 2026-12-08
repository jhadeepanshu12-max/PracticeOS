# PracticeOS scope (from Leapforge developer brief)

Audience: CA firms and tax practitioners. Suggested price ₹19,999. Development ports: app 3108, database 5448. Accent: light #0369a1, dark #38bdf8.

## Roles
Partner (Owner), Manager, Staff (articles and assistants), Accounts. Staff can access only assigned clients and tasks.

## Required modules
- Clients: individual/HUF/firm/LLP/company/trust, PAN, GSTIN, TAN, CIN, contacts, services and fee per service.
- Editable compliance due-date rules for GSTR-1, GSTR-3B, TDS quarterly returns, advance tax, ITR, tax audit and ROC annual filings. Seed FY 2026-27 dates as verify.
- Tasks per client and period, assigned staff, statuses not started/waiting on client/in progress/review/filed, checklist, ARN, filed date, time spent and manager review.
- Client document requests and unauthenticated secure upload links at /p/<token>; encrypted files and per-item status.
- WhatsApp click-to-chat or email reminders, prewritten messages and last-sent date.
- Recurring monthly/quarterly/yearly service fees, GST/SAC invoices, one-off invoices, receipts, outstanding balances and ageing.
- Staff workload and overdue counts.
- Dashboard: due this week by service, overdue filings, waiting on clients, unbilled work, fees outstanding.
- Prints: invoice, receipt, client document checklist, engagement letter template in Settings.

Out of scope: storing government portal passwords and filing returns through APIs.

Encrypt PAN, Aadhaar if stored, bank details, uploaded client documents and notes. Seed firm: Agarwal & Associates, Chartered Accountants, Pune; 80 clients, 6 staff, three months of tasks and filings.

## Shared product requirements
First-run setup, evaluation state, business profile/letterhead/UPI/numbering/GST/footer settings, user roles, audit log, owner-only licence settings, optional encrypted SMTP password, CSV export, backup/restore, /api/health, no telemetry and no external runtime calls except buyer-configured SMTP.
