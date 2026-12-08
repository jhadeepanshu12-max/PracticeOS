# Security status

Implemented:
- AES-256-GCM encryption helper for selected client identifiers (PAN, TAN, CIN).
- HMAC-SHA256 lookup hash helper for PAN, with a separate `IDENTIFIER_HASH_KEY`.
- Client API validates PAN/GSTIN/TAN formats and performs firm-scoped duplicate checks.
- API responses mask PAN and never return decrypted PAN/TAN/CIN.
- Prisma uniqueness constraints for client PAN hash and GSTIN are scoped to `firmId`.

Not implemented / production blockers:
- Authentication and signed session cookie enforcement.
- Server-side role authorization and tenant scoping derived from authenticated session.
- Rate limiting, login lockout, session revocation and complete audit trail.
- Secure encrypted document upload, public token revocation and retention controls.
- Complete database-backed module workflows, backup/restore and operational monitoring.

**Do not deploy publicly or use real client data until all production blockers are implemented and tested.**

Key handling:
- `ENCRYPTION_KEY` must decode from Base64 to exactly 32 bytes. Losing it makes encrypted identifiers unreadable.
- `IDENTIFIER_HASH_KEY` must decode from Base64 to exactly 32 bytes. Rotating it requires a controlled re-hash of all existing PAN records.
- Never commit `.env`, keys, passwords or production data.


## Authentication update

An initial password sign-in flow and HttpOnly session cookie are now implemented. This is not a production security certification: MFA, password reset, rate limiting, complete RBAC enforcement, per-request session revocation, audit coverage, and end-to-end security tests remain outstanding.
