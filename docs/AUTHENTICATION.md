# Authentication implementation

- Email/password sign-in uses the existing bcrypt password hashes in `User.passwordHash`.
- Successful sign-in issues an 8-hour HS256 JWT in an HttpOnly, Secure-in-production, SameSite=Lax cookie.
- Protected application routes and `/api/clients` require a valid session.
- Tenant scope for the clients API is taken from the verified session's `firmId`, not the public firm environment variable.
- `/api/auth/me` rechecks user active state, firm membership and `sessionVersion`.
- Sign out clears the browser session cookie.

## Before production deployment

1. Set a unique `SESSION_SECRET` of at least 32 characters in the hosting provider's secret manager.
2. Set `ENCRYPTION_KEY` and `IDENTIFIER_HASH_KEY` to separate, randomly generated 32-byte Base64 values. Keep backups of these keys; encrypted identifiers cannot be recovered without the encryption key.
3. Rotate the demo user's password and remove demo accounts.
4. Add password reset, invitation flow, MFA, rate limiting, audit events, session revocation enforcement on every protected API, and role-specific authorization before inviting real staff.
5. Do not expose Prisma Studio or database credentials publicly.
