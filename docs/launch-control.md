# MULTUM WEBSITE 5.0 — Launch Control Center

**Decision: HOLD production.** This is an internal evidence snapshot dated 2026-11-30, not a public dashboard, not a deployment authorization, and not a live monitoring service.

## Candidate
- Runtime commit: `47216de7121d63fd0d60b3e830e2453eb660ed2e`
- Preview: https://1a7d3012-09.fuks19200.workers.dev
- CI: https://github.com/fuks19200-ctrl/09/actions/runs/46483563277 — 53/53 browser tests, including all three mocked account lifecycle scenarios.
- Draft PR: https://github.com/fuks19200-ctrl/09/pull/13
- Lock SHA-256: `d2153369a402b0d627f61bf52bac4707dd435184a4b918fab112cc2f5af9e1af`
- Production traffic observed unchanged: `00ce6742-872f-470f-8fb1-ab0aa6094510` at 100%; not a verified healthy rollback target.

## Unified gates
The machine-readable register is [launch-control.json](launch-control.json). Run `node scripts/launch-control.mjs` to print the decision and outstanding required gates. Exit 1 means HOLD; zero does not authorize or execute deployment. Revalidate evidence against the exact runtime candidate and current infrastructure before release.

| Gate | Priority | Status | Owner | Evidence |
|---|---|---|---|---|
| BUILD | P0 | PASS | website | CI 46483563277 |
| BROWSER | P0 | PASS | website | CI 46483563277 |
| EXPORT | P0 | PASS | website | CI 46483563277 |
| PREVIEW | P0 | PASS | website | Preview 1a7d3012, live read-only audit |
| SECRETS | P0 | PASS | website | CI 46483563277; pattern scan, not complete security audit |
| PERF_LAB | P1 | PASS | website | CI 46483563277; laboratory only |
| DNS_HTTPS | P0 | FAIL | registrar/support | Live read-only audit 2026-11-30 |
| AUTH_REAL | P0 | NOT TESTED | website + automation | Mocked browser test passed; isolated writable environment not established |
| RLS_REAL | P0 | NOT TESTED | automation | Production metadata inspected; no real user rows accessed |
| ORDERS_REAL | P0 | NOT TESTED | automation | 7 local handler scenarios with mock RPC/Telegram; SQL implementation inspected |
| TELEGRAM_RETRY | P0 | NOT TESTED | automation | Inspected duplicate branch does not resend; recovery not verified |
| DEPLOY_PATH | P0 | NOT TESTED | owner + website | No production changes |
| ROLLBACK | P0 | NOT TESTED | owner + website | Current traffic 100% Worker 00ce6742-872f-470f-8fb1-ab0aa6094510; health unconfirmed |
| PRODUCTION_ARTIFACT | P0 | NOT TESTED | website | Only preview published |
| VISUAL_OWNER | P1 | NOT TESTED | owner + website | First-screen screenshots reviewed, not complete owner acceptance |
| ACCESSIBILITY | P1 | NOT TESTED | website | Targeted automated checks passed; no certification |
| RELEASE_APPROVAL | P0 | NOT TESTED | owner | No authorization for production |
| ONLINE_PAYMENT | P0 | N/A | owner | Behavioral Design OS 5.0, website architecture |
| FIELD_CWV | P2 | NOT TESTED | website | Lab metrics only |
| NEW_ANALYTICS | P2 | NOT TESTED | automation + website | Client pilot only; not required for initial launch |

## Required sequence
1. Registrar/support restores DNS. Recheck NS/A and HTTPS using independent resolvers; record time and response. Do not edit DNS without authorization.
2. Automation coordinates an existing or approved isolated test environment; verify real Auth, RLS, order persistence and concurrency, notification retries. Do not create real customers, orders, or Telegram messages.
3. Owner reviews preview and approves visual content and rights; website completes manual accessibility and Safari checks.
4. Owner selects one production deployment path; GitHub Pages workflow still auto-publishes on main push. Record intended Worker target and a previously verified healthy rollback target. Do not merge main.
5. Verify green CI and clean locked build for the approved runtime commit. Build a fresh production artifact, scan it, check headers and canonical, ensure preview-only restrictions are absent. Do not reuse preview artifact.
6. Obtain explicit owner authorization for the exact release and traffic change. Confirm public availability, core routes, error rates, and authorized isolated checkout checks after release. If failure, seek rollback approval to verified healthy version; do not roll back database/DNS blindly.
7. Monitor field performance and conversion only after launch; never confuse consented browser events, confirmed server leads, or purchases.

## Source and limitations
Behavioral Design OS 5.0: website first, no online payment; explicit QA evidence and no false claims. See existing release-hardening, final-acceptance, production-readiness, integration-acceptance, security-reliability, account-lifecycle and release-reproducibility documents. This record introduces no new runtime features and changes no production data, domain, deploy settings or traffic. Full real-user, server security, notification and visual acceptance remain open.
