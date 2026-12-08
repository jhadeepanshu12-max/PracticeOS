# PracticeOS — polished development release candidate

Practice management workspace for Indian CA firms and tax practitioners.

## Included
- Next.js 16 / React 19 / TypeScript
- PostgreSQL + Prisma 5
- Client directory backed by PostgreSQL
- AES-256-GCM field encryption and HMAC-SHA256 PAN lookup helper
- Firm-scoped duplicate PAN/GSTIN validation in the client API
- Responsive navigation and colorful UI refresh
- Vitest tests for domain logic and client API validation

## Local setup
1. Install Node.js 22+ and PostgreSQL (or Docker).
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL`, `ENCRYPTION_KEY`, `IDENTIFIER_HASH_KEY`, `SESSION_SECRET`, and optionally `PRACTICEOS_FIRM_ID`.
4. `npm install`
5. `npx prisma generate`
6. `npx prisma db push`
7. `npm run db:seed`
8. `npm run typecheck`
9. `npm run test`
10. `npm run dev` — http://localhost:3108

Generate independent 32-byte Base64 keys with:
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

Do not replace an existing `ENCRYPTION_KEY` after encrypted client identifiers have been stored. Keep both keys private and backed up.

## Deployment warning
This package is NOT production-ready. Several modules still display sample/preview data, and server-side authentication/authorization is not yet implemented. Do not deploy publicly or use real client records until those blockers are completed. A successful `next build` alone does not make a multi-tenant CA practice system safe for production.

See `docs/IMPLEMENTATION-STATUS.md`, `SECURITY.md` and `docs/SECURITY-STANDARD.md`.


## Sign-in

The sign-in page is available at `/login`. It uses the seeded partner account only for local development:
- Email: `partner@demo.practiceos.in`
- Password: `Demo@12345`

Change this password immediately and remove demo access before any public deployment. See `docs/AUTHENTICATION.md`.
