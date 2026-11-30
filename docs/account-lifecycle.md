# Account Lifecycle & Access Control — 2026-11-30
Website only; no real user, mail, purchase or database write. Baseline CI 46444515535: 50 passed; export 58 pages, 2725 references, 55 sitemap URLs, zero known dependency vulnerabilities. Previous preview route automation timed out twice; individual GET later returned 200 in 0.61s, not proof of persistent resolution.
## Changes
Purchase results are explicitly scoped to current user ID; stale results hidden during account transition and asynchronous reads invalidated. Auth events clear purchases and account tab on identity change. Sign-out clears email/password and profile draft; duplicate sign-out guarded. Recovery state preserved across initial session events until password update. Credentials disabled during pending submission.
## Browser integration harness
All external traffic intercepted or aborted. Synthetic Supabase Auth and PostgREST responses; test unsuccessful and successful login, per-user purchase query, reload, logout and second account, signup questionnaire and no-confirmation guard, generic recovery email request. New CI must verify these scenarios. No real JWT verification, password reset email/link delivery or multi-user RLS certification. Earlier catalog metadata confirms owner-based SELECT policy but cannot substitute for isolated database tests.
## Release gates
DNS, owner visual approval, real isolated Auth and RLS verification, actual SQL concurrency and Telegram retry/delivery. No production changes. Do not merge main or switch Worker traffic without approval.
