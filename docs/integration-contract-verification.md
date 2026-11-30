# Integration Contract Verification — 2026-11-30

## Verified
- CI https://github.com/fuks19200-ctrl/09/actions/runs/46490073736: 13/13 PostgreSQL 17 fixture checks passed. RLS with synthetic identities, direct privileges, three concurrent duplicate submissions, one insertion, deduplication and caps. The container stopped after the job.
- CI https://github.com/fuks19200-ctrl/09/actions/runs/46490073471: 65 Chromium + 12 WebKit tests passed, clean build, 58 HTML files, 2725 local references, 55 sitemap routes, 367 scanned text files and zero known npm vulnerabilities.
- Read-only production catalog inspection: eight previously scoped shop/production tables have RLS enabled. For both anon and authenticated roles (16 combinations), checked SELECT, INSERT, UPDATE, DELETE, TRUNCATE, column-level SELECT/INSERT/UPDATE. Only authenticated SELECT on purchases is granted among these checked privileges. No customer data inspected. This is metadata evidence, not actual JWT enforcement, role escalation or full security audit.
- Connected Supabase projects: two active projects, neither identified as isolated shop QA. Do not repurpose the education project. No new cloud project, paid branch, customer or production notification.

## Automation Engine acceptance handoff (prepared, not dispatched)
Prerequisite: identify an existing dedicated non-production shop instance, or obtain approval for a disposable local Supabase stack. Use schema-only export from authorized source, sanitize secrets and endpoints, no production rows, no production env files. Keep private server sources out of this public website repository. Reuse existing backend, no duplicate infrastructure.

Required evidence:
1. Real Auth test: two synthetic accounts with isolated mail capture; registration, login, refresh, reset link, update, logout; ensure settings match approved password-only signup. No live email recipients.
2. Actual database policies: use separate authenticated JWTs, verify own purchases, explicit foreign-ID queries return no rows, denied client writes and denied privileged RPC access. Confirm no user_metadata-based authorization.
3. Actual intake RPC/Edge: validate CORS independently from authorization; submit 3 simultaneous identical requests, verify same receipt and exactly one durable row; verify distinct content, 10-minute duplicate rule and both rate limits with isolated clock/fixtures. Verify no real notification.
4. Notification failure: use local Telegram stub; persist failure, verify recovery path exists or propose it, demonstrate retry without duplicate send. Do not introduce duplicate worker before inspection.
5. Produce sanitized evidence (version, fixture counts, expected/observed status, PASS/FAIL/NOT TESTED), remove synthetic accounts and destroy temporary stack.

## Decision
HOLD. Fixture PASS does not close real integration gates. No production authorization or changes. Remaining owner and website gates include domain recovery, single deployment path, healthy rollback target, visual approval, manual accessibility, release approval. No new runtime website features added.
