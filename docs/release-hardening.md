# MULTUM WEBSITE 5.0 — release hardening
Status: preview only; production deployment and DNS changes require explicit owner approval.

## Preview isolation
Client policy allows backend calls only from https://multum.online and http://127.0.0.1:4173 (existing Playwright harness, all external requests mocked or aborted). Other origins disable credentials and order submission, avoid draft persistence, and do not call the legacy analytics endpoint. Local commercial event pilot remains ephemeral. No server-side authentication/CORS guarantees are inferred. The UI guard is not an authorization boundary.
After build run node scripts/prepare-preview.mjs, then wrangler versions upload only. Preview CSP restricts connect-src to self and native form submission to none; preview noindex is mandatory. Do not reuse preview out directory for production. Rebuild a clean production artifact when separately approved. Check headers and canonical using release-readiness.mjs and browser acceptance. CSP does not protect a hostile user who controls their browser, nor replace server-side validation, RLS or rate limiting.

## Release gate
1. Exact approved commit in draft PR; green CI, static references, SEO, accessibility and responsive review. Confirm real approved photos and copy. No test data in real DB.
2. Verify public DNS/HTTPS, production CORS, auth configuration and isolated test accounts, order idempotency and server-side confirmations. Verify security and data retention with automation agent.
3. Record currently deployed Worker version and traffic split read-only with wrangler deployments list and versions list; confirm exact rollback ID and permissions. Record evidence, not secrets. Verify only one intended production channel.
4. Owner must explicitly approve production release. Build clean artifact without preview-only CSP/noindex. Confirm production headers separately. No main merge or versions deploy until approval.
5. If production release regresses, use owner-approved rollback to the recorded previously healthy Worker version; verify DNS/HTTPS, routes, canonical and error rates. Do not roll back DNS or database blindly. No rollback is executed by this document.

## Current blockers
DNS SERVFAIL previously observed; live authentication, real server-side lead deduplication, manual visual acceptance and production deployment are not tested. New analytics transport not enabled. Do not claim production readiness.
