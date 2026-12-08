# PracticeOS implementation status — consolidated workflow update

## Implemented in this update
- Compliance due-date rules: create, list, activate/pause, and CSV export.
- Tasks and filings: create, list, change status, and CSV export.
- Document requests: create, list, update status (Requested / Received / Verified), and CSV export.
- Reminder drafts: create and list firm-scoped reminder logs, with CSV export. This does not send email or WhatsApp messages.
- Settings: firm profile read/update; partner-only team member creation and activation/deactivation; audit activity display.
- API routes enforce the authenticated user's firm boundary and validate submitted data.

## Existing limitations — do not treat as implemented
- A due-date rule is stored as a reusable rule; this update does not generate statutory task instances automatically.
- Document requests do not yet issue client upload links or store uploaded files.
- Reminder records are drafts/logs only. SMTP, WhatsApp provider delivery, scheduling, and delivery receipts are not implemented.
- Letterhead/document branding, billing preferences, and licence management do not have persistent workflows in the current schema.
- Team member creation uses a partner-created temporary password; no invitation email or forced password-reset flow is included.
- Other modules such as billing, reports, and workload retain their existing implementation status.

## Deployment
No Prisma schema changes are included in this update. Existing Neon schema can be retained. Run the checks locally, commit, and push to the connected GitHub `main` branch. Vercel should build from that commit.
