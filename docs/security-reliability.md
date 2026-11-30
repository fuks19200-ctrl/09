# Security & Reliability — 2026-11-30
Read-only MULTUM SHOP audit and isolated execution of the deployed submit-order v5 source. No database changes, customer rows, real account operations, Telegram messages or production test traffic.

## Findings
- CI 46442020611 passed 49/49 browser tests, build, 58 HTML pages, 2725 local references, 55 sitemap URLs, zero known dependency vulnerabilities; 12 lab CLS results zero.
- PostgreSQL intake function uses a transaction advisory lock, same request ID/source deduplication, identical-content deduplication for 10 minutes, 5 orders/hour per intake key and 60/hour globally. Unique constraints were verified earlier. CORS is not authentication; the global cap can affect legitimate traffic during abuse. Actual database concurrency and rate-limiter behavior require isolated database testing.
- Actual deployed Edge Function source executed locally using synthetic environment values, a mock atomic RPC and intercepted Telegram/DB fetches. Seven scenarios passed: disallowed origin, preflight, malformed/invalid payloads, rate-limit response, DB failure, concurrent same UUID (mock RPC), Telegram failure and duplicate retry. Zero real network calls from the harness. Temporary source and harness were removed; no deployed code copied into this public website repository.
- Cron has active multum-production-control. Its inspected source sends scheduled operational summaries and records delivery counts. The intake handler records recipient delivery, but its duplicate branch returns before notification. No automatic retry of the initial failed notification was identified in the inspected code. Do not equate this with a complete audit of every automation pathway. Assign to automation agent: confirm existing reconciliation, then implement/test retry in isolated environment if absent, without duplicate messages.
- Website cached attribution is now revalidated at submission; unexpected keys and invalid values are excluded. Added mocked rate-limit/retry regression. New browser CI required.

## Release blockers
DNS, owner visual acceptance, actual multi-user RLS tests, auth lifecycle, SQL concurrency, rate-limit behavior and real notification delivery/recovery in an approved isolated environment. No claim of production readiness. No new infrastructure or paid services authorized.
