# Consolidated PracticeOS update

This package replaces the existing files in the same relative paths. It adds firm-scoped database workflows for tasks, due-date rules, document requests and reminder drafts, and improves Settings with partner-only team access management and audit visibility.

Before deployment:
1. Back up the current project folder.
2. Extract this package over the current project folder (do not overwrite `.env`).
3. Run `npm install`, `npx prisma generate`, `npm run typecheck`, `npm run test`, and `npm run build`.
4. If checks pass, commit and push to GitHub. Vercel will redeploy.
5. Test using non-sensitive demo data first.

No `.env`, database dump, or `node_modules` directory is included.

Important: Reminder actions save drafts only; they do not send messages. Document requests do not yet create secure client upload links. Due-date rules do not auto-generate tasks. See `IMPLEMENTATION-STATUS.md`.
