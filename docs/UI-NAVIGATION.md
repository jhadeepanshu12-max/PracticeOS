# UI and navigation map

## Primary navigation

- Overview (`/dashboard`)
- Clients (`/clients`)
- Compliance calendar (`/calendar`)
- Tasks & filings (`/tasks`)
- Document collection (`/documents`)
- Reminders (`/reminders`)
- Billing & receipts (`/billing`)
- Team workload (`/workload`)
- Reports (`/reports`)
- Settings (`/settings`)

The shared `components/app-shell.tsx` renders the persistent desktop sidebar, compact mobile drawer, top bar, theme switch and firm/user context. All module pages render inside the same application shell.

## Shared UI

`components/page-kit.tsx` provides the shared page header, metric cards, status pills, searchable/filterable table and module-page composition. Theme and semantic status tokens live in `app/globals.css`.
