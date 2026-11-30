# Integration Acceptance — MULTUM WEBSITE 5.0
Read-only production inspection, 2026-11-30. Project MULTUM SHOP only; no customer records, writes, test accounts, real orders, Telegram messages, secret values or infrastructure changes.

## Verified baseline
CI 46426976370: 48 browser tests passed, zero known dependency vulnerabilities; 58 HTML files, 2725 local references and 55 sitemap URLs. 12 lab snapshots CLS zero. Previous preview 58/58 routes passed.

## Server evidence
- MULTUM SHOP ACTIVE_HEALTHY. submit-order v5, telegram-webhook v44, multum-funnel v1 ACTIVE. Public intake deliberately uses verify_jwt=false; CORS is not authentication.
- Catalog metadata: RLS enabled on production_orders, shop_purchases, multum_funnel_daily, notification preferences/reads, production_admins, production_order_attribution and production_order_deliveries. anon/authenticated have no direct SELECT/INSERT on those tables except authenticated SELECT shop_purchases, owner predicate auth.uid() = user_id. This is metadata inspection, not a live multi-user RLS test.
- Unique indexes on order request_id, queue_number, and primary id; intake RPCs accept_production_order and accept_production_order_attributed are invoker functions with execute denied to anon/authenticated and allowed to service_role.
- submit-order validates origin, POST, max request bytes, consent, honeypot, UUIDv4, and field limits; calls attributed RPC, handles rate-limit response and duplicate receipt. Attribution RPC normalizes allowed UTM tokens and maps channel; no client-supplied campaign hint trusted without match.
- Server saves before Telegram notification, sends to active admins, tracks per-recipient delivery, returns receipt even if delivery fails. Duplicate branch returns receipt before notifications. Retry/reconciliation path not verified; automation agent should verify existing recovery workflow before modifying it. Do not equate order receipt with Telegram delivery or payment.
- Server CORS code also permits www.multum.online and multum.vercel.app; current website guard permits only canonical and isolated local harness. No changes made to CORS. Confirm allowed origins with owner/automation agent before any tightening.
- Actual rate-limit correctness, concurrency, Telegram delivery/retry, and RLS across isolated users not tested. No isolated writable project established; do not use production for tests.

## Website changes
Shared confirmation parser: only strict ok:true, valid bounded receipt identifier or positive safe integer on HTTP success; invalid/malformed responses show retry and never render receipt. Existing request ID reused. Synchronous auth-submit lock avoids double submission. Added mocked malformed success regression. All previous browser tests use intercepted APIs; new CI pending.

## Required isolated acceptance
Create/use an approved isolated environment with synthetic users, isolated database and Telegram delivery stub or explicit private test destination. Test cross-user access denial, login/signup/recovery, order validation, same UUID under concurrency, rate limiting, notification failure/retry, receipt reconciliation and attribution consent. No real traffic. No new paid service or production change without owner approval.
