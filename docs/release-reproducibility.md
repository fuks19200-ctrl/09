# Release Reproducibility — MULTUM WEBSITE 5.0
Candidate branch only. No merge, production deploy, DNS, Supabase or Telegram changes.

## Dependency and CI baseline
- Prior CI 46481149405: 51 passed, 2 failed due to ambiguous status locators in new account lifecycle tests. Signup test passed. Status selectors scoped by expected text; rerun required.
- Local npm lockfile v3 generated from existing dependency graph: 430 package entries, all resolved URLs on public npm registry; root dependencies match package.json; Linux x64 and Darwin arm64 native variants present. Offline npm ci dry-run passed. Lock pins Next 15.5.29, React 19.3.1, Supabase JS 2.94.0 and Playwright 1.56.1; no new dependencies introduced.
- Browser QA and preview workflow now use npm ci and Node major 22; preview Wrangler pinned to previously verified 4.169.1. Exact Node patch and externally fetched fonts/toolchain may still vary; not a claim of byte-for-byte identical builds.
- Focused public secret pattern scan runs after build before preview upload; prints filenames/categories only, not matched secret values. Covers tracked text and exported text; not a full repository history, binary, entropy or runtime secret audit.
- Existing GitHub Pages deploy workflow remains unchanged pending owner release decision. It can publish on main push. Do not merge this PR without explicit approval and an agreed single production deployment path.

## Launch gate
Exact candidate green CI; fresh build via npm ci; clean public artifact scan; no preview-only CSP or noindex on production artifact; verify custom domain DNS/HTTPS, confirmed production rollback version, approved visual/content and actual isolated auth/order/Telegram/RLS/concurrency acceptance. Do not reuse preview artifact for production. Record exact commit, lock SHA-256, runtime and Worker version. Confirm post-release availability and checkout with authorized synthetic fixtures only. Rollback requires separate approval; prior Worker version is a reference, not verified healthy.
