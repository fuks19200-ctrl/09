# Final acceptance — MULTUM WEBSITE 5.0
Release candidate; preview only. Do not merge main or switch Worker traffic without explicit owner approval.

## Verified baseline
Commit 1acbaad68967d650c632e05d6e833f8fc535adeb, CI run 46374243966: 45/45 browser tests, build, 58 HTML files, 2711 references, 55 sitemap URLs, dependency audit 0 known vulnerabilities. Lab: 6 routes at 390/1440, no errors or overflow; mobile account CLS 0.188, other routes zero. Not field performance.

## Candidate changes
Reserve the account status footprint through hydration rather than inserting/removing status panels. Preserve preview warning and disabled auth inputs. Add CLS >0.1 as a laboratory failure gate. Read-only exhaustive route audit on an exact preview URL verifies status, canonical, noindex and preview network restrictions; includes an expected 404. Run after clean export and preview upload. Browser test and performance gate require a new green CI before acceptance.

## Remaining release gates
- Verify new CI, full published route audit and manual visual approval of approved photographs, composition and crops. Screenshots produced by CI are not automatically human-reviewed.
- WCAG 2.2 AA: automated checks cover only selected requirements. Full manual audit (screen reader, zoom, keyboard, contrast across states, Safari) remains NOT TESTED.
- Production DNS SERVFAIL and live end-to-end account/order integrations remain blocked; test only isolated accounts and data after owner/automation coordination.
- New analytics server storage, authoritative leads, database RLS and deduplication not certified. No conversion uplift claimed.
- Existing Worker traffic baseline 00ce6742-872f-470f-8fb1-ab0aa6094510 (100% observed); health unconfirmed. Follow release-hardening.md; no production or DNS changes.
