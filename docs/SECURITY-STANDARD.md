# Leapforge Marketplace security standard (every product)

Every Marketplace product must meet this before it is listed. The listing's "Security" section may claim ONLY what
is on this list, is implemented, and is covered by a passing test. Write `SECURITY.md` in the product folder saying
exactly what is done, and how to rotate or back up the keys.

## 1. Data encryption
- **At rest, field level:** AES-256-GCM, with a random 12-byte IV per value and the auth tag stored with it.
  - Format: `enc:v1:<iv>:<tag>:<ciphertext>` in base64url.
  - Implement it once in `lib/crypto.ts` with `encrypt()` / `decrypt()` / `isEncrypted()`.
  - The key comes from env `ENCRYPTION_KEY`: 32 bytes, base64. The app refuses to start in production without a
    valid key, with a clear error message. In development a fixed dev key is fine.
  - Add `ENCRYPTION_KEY=` to `.env.docker.example`, with the comment: `openssl rand -base64 32`, "keep a copy
    safe: without it encrypted fields cannot be read".
- **What gets encrypted:**
  - Integration secrets: SMTP password, gateway/API secrets, webhook secrets.
  - Bank account numbers.
  - PAN/Aadhaar if stored.
  - Anything medical: complaints, history, examination, diagnosis, allergies, notes, prescriptions' free text.
  - Uploaded documents that hold personal or medical data: encrypt the file bytes on disk with the same scheme.
- **What stays plain:** fields that must be searched or sorted (name, phone, invoice numbers). Say so in SECURITY.md.
- **API keys the product issues** (e.g. a webhook or API key for the buyer's own tools): store only a SHA-256 hash,
  show the key once, and match by hash.
- **Passwords:** bcrypt, cost 12. No password or secret ever reaches the client bundle or the logs.
- **In transit:** the app sets HSTS and `Secure` cookies when `COOKIE_SECURE=true` (the default in docker). INSTALL
  says to run it behind HTTPS.

## 2. Access control
- Every page AND every server action / route handler checks the session and the role's permission on the server,
  through a single helper.
- Record-level scoping is enforced in the query: a sales rep's own leads, a doctor's own appointments, a teacher's
  own batches, a seller's own data. Never rely on hiding a link.
- IDs in URLs are not trusted: a forbidden or missing record gives the same 404.
- Public share links use tokens of at least 128 random bits (`randomBytes(24)` base64url). They show the minimum
  information, can be revoked, and cannot be enumerated.

## 3. Sessions and login
- Signed JWT session cookie: `HttpOnly`, `SameSite=Lax`, `Secure` behind HTTPS, with an expiry.
- Changing a password invalidates the user's other sessions (a session version on the user).
- Login is rate-limited per IP and per account, with a temporary lock after repeated failures. The error message is
  generic ("Email or password is wrong").
- Server actions get Next's built-in origin check; route handlers that change data check `Origin`.

## 4. Input and output
- zod validation on every action and route input, with length limits on every string.
- No `dangerouslySetInnerHTML` with user data. Escape user text in printed documents and emails.
- Uploads:
  - check size, allow-list types by magic bytes (not only the extension), store under a random name outside
    `public/`;
  - serve only to signed-in users with permission, with `Content-Disposition` and `X-Content-Type-Options: nosniff`;
  - never serve uploaded SVG or HTML inline.
- CSV export: neutralise formula injection (prefix cells starting with `= + - @` with `'`).

## 5. Headers (next.config.ts `headers()`)
- Content-Security-Policy:
  - `default-src 'self'`; `img-src 'self' data: blob:`; `style-src 'self' 'unsafe-inline'`;
  - `script-src 'self' 'unsafe-inline'` (Next needs inline scripts unless nonces are wired);
  - `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`; plus anything the product truly needs.
- Plus:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (when COOKIE_SECURE);
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`;
  - remove `X-Powered-By` (`poweredByHeader: false`).

## 6. Audit, backups, dependencies
- Audit log of sign-ins, failed sign-ins, permission changes, exports, deletions, and (for ClinicOS) views of
  clinical records: who, what, when, IP.
- `scripts/backup.sh`:
  - optional encryption: if `BACKUP_PASSPHRASE` is set, the dump is encrypted with
    `openssl enc -aes-256-cbc -pbkdf2 -iter 200000`;
  - the restore steps cover both cases;
  - remind the buyer to keep `.env` (it holds ENCRYPTION_KEY) with the backups, separately.
- `npm audit --omit=dev --audit-level=high` must be clean, or every remaining finding is explained in SECURITY.md
  with why it doesn't apply.

## 7. Tests that must pass (add to the product's test suite)
- **vitest:** encrypt/decrypt round trip; tampered ciphertext or a wrong key fails; API-key hashing; CSV formula
  neutralising.
- **Playwright `e2e/security.spec.ts`:**
  - every protected route redirects or 401s when signed out;
  - each lower role is refused on higher-role pages and on at least two server actions (call the action as that role,
    expect refusal);
  - IDOR: role A opening role B's record by URL gets 404;
  - an XSS payload saved in a text field renders as text on screen and in the printed document;
  - login lockout after repeated failures;
  - the security headers are present on a page response;
  - the session cookie flags are right;
  - an upload of a disallowed type (e.g. .html or an .exe renamed .pdf) is rejected;
  - a share token from a different record, or a random one, gives 404;
  - a DB check that an encrypted column holds `enc:v1:` text, not the plaintext.
- Report the security test count separately in FEATURES.md "Tested".

## 8. What the listing may then say (only if all of the above is true for that product)
"Sensitive data encrypted with AES-256-GCM · passwords hashed with bcrypt · role checks on the server for every
action · login lockout · security headers · audit log · optional encrypted backups · N automated security tests".
Do not claim certifications, "bank-grade", "unhackable", or compliance (HIPAA/DPDP) we have not been assessed for.
