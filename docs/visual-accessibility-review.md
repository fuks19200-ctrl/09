# Visual and accessibility review — 2026-11-30
Source: MULTUM Behavioral Design OS 5.0, website architecture, semantic tokens, sensory design and acceptance. Visual evidence: browser CI 46490073471, artifact browser-qa-report (six full-page snapshots each at 390 and 1440 widths). Reviewed 12 screenshots, first screens and overall page composition. Not native Safari/iPhone, complete manual WCAG audit, or owner approval.

## Observations
- Hero has brand, slogan, school label, primary education and secondary platform CTA; mobile copy precedes photo. Real identity/rights of founders image must be confirmed by owner; do not infer identity from photo.
- Programs BASIC/Sage, ULTRA/Forest, CUSTOM/Signal (orange revision retained), consistent three-card geometry on desktop; vertical layout mobile. No price/copy changes.
- Portfolio and AI Lab use consistent paper/ink/Signal typography and layout. Service overview hero still uses rural wooden house visual, weak fit for the broad service proposition. Owner-approved alternative required; do not silently replace imagery.
- Desktop nav uses English labels; standard's Russian navigation discrepancy requires approved copy decision; do not alter approved labels without agreement.
- Three below-fold areas appeared blank in screenshot evidence. Source shows lazy image attributes; previous screenshot harness captured full page before loading all lazy images. This is a limitation of QA evidence, not proof of missing live assets.
- Updated screenshot harness now waits for image decoding after capturing initial lab metrics. Unresolved images are reported separately and fail the run. New real-scroll regression for homepage headphone photo and services portfolio photo at 390/1440. New CI pending.
- No new runtime website features or layout changes. Full WCAG 2.2 AA, native Safari, assistive technology, zoom and owner visual/content approval remain NOT TESTED. Do not equate 77 earlier browser checks with manual accessibility certification.
