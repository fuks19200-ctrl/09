# MULTUM Master Protocol 3.0 — execution register
Baseline: main b086744f1a93e476586b4aace0e15183fb2e4081; tested candidate f3be34ddc62dd2748f60b7f83f52bc230f8ea58d; PR #11.
Scope: website only. No payment, platform, bot, production database, auth settings, credentials or catalogue price changes.
## Requirements matrix
| Priority / type | Requirement | State |
|---|---|---|
| P0 mandatory | Preserve routes, cart, application/auth logic | Retained; previous mocked E2E passed; new run required |
| P0 mandatory | No live test orders or payment | Retained |
| P1 approved | Eight primitive colors, Montserrat, founders photo, slogan, exactly two hero links | Implemented; visual photo crop acceptance open |
| P1 approved | Parallel living portfolio | Retained from original (5/3 lanes) |
| P2 recommended | Group tasks, contextual help, visible progress, correct errors | Cognitive tokens and form grouping applied; full task audit open |
| P3 design | Intelligent Editorial / Soft Precision | Selected below |
| P4 recommended | 12/8/4 grid, 64/32/20 insets, 144/96/64 section rhythm | Layout tokens and shared insets applied; actual full 12-column migration partial |
| P4 conflict | proposed radius-lg 20 vs master panels 24; pressed D85B1C with Ink 4.491:1 | Master takes precedence for new panels; use C74C17 with White 4.693:1 |
| P4 hypothesis | orange salience improves correct CTA discovery | Not measured; no telemetry |
| P5 optional | Optical Edge / Titanium / tracking | Defer pending visual review; avoid decorative noise |
| Unverifiable | Live multum.online and protected preview | DNS/network unavailable to local container; Vercel deployment and CI accessible |
## Creative direction comparison
A / Intelligent Editorial: full-bleed founder photo, porcelain/ink ground, restrained Signal, architectural asymmetry, moving folio, Carbon footer. Mobile stacks text above undistorted photo. Strong continuity; crop requires review. SELECTED.
B / Carbon Gallery: dark majority, gallery-led imagery and high-contrast title, Forest accents; compelling studio presence but weakens light educational identity and may make reading heavier. Not selected.
C / Botanical Learning: Sage/Forest-majority, calm modular product navigation, lower contrast decorative rhythm; stronger educational focus but less premium photo impact. Not selected.
No external brand templates copied. Brand references require further visual review.
## Source and scientific decisions
Pack: brief DOCX and PDF copy, seven HTML labs, CSS/JSON manifests and README. Master 3.0 supersedes proposed defaults. Learning/platform material is reference only. Cognitive load lab's 8-trial split-attention pilot is not evidence of commercial-site effect. Source anchors: https://doi.org/10.3758/s13423-024-02615-z (associations, not induced emotion); https://pmc.ncbi.nlm.nih.gov/articles/PMC4000819/ (16 participants, monochromatic light, not HEX); https://doi.org/10.3758/s13423-020-01859-9 and https://doi.org/10.1167/7.2.17 (search/clutter, no measured MULTUM gaze); https://doi.org/10.1111/nyas.14919 (curvature preference is contextual); https://pubmed.ncbi.nlm.nih.gov/21828237/ (size and reading); https://doi.org/10.1007/s10648-019-09465-5 (instructional load; transfer to commerce is hypothesis); https://www.w3.org/TR/WCAG22/ (normative).
Hypothesis checks: compare single vs competing CTA using identical content/size/position, accuracy and completion; compare grouped vs scattered instructions using errors/completion/time; compare readability under actual mobile conditions. No results claimed.
## Changes
Shared semantic colors, motion, materials, 12/8/4 grid variables, cognitive tokens, consistent insets, hero slogan, mobile image in flow without stretching, shared Carbon footer, hover/pressed contrast, form grouping/required markers and busy states. Previous living portfolio remains.
## Verification
Opaque contrast calculation: Ink/Signal 6.226; Ink/E36324 5.023; White/C74C17 4.693; Paper/Forest 11.014. Must test on real surfaces. CI extends responsive runs to 320/390/768/1024/1440/1920/2560; checks hero content and hover/pressed; existing functional tests mocked. No full WCAG certification, actual live registration or delivery, field CWV, Figma file, full screenshot inspection, full external brand/source review or photo-by-photo visual inventory yet. Current repo contains 76 image assets, including 54 portfolio upload entries; no unapproved replacement. Do not merge until candidate checks and required visual review.

## Visual review of previous candidate
Downloaded CI artifact 15343481866 from run 46344031121; examined actual 1440, 768, 390 screenshots. Desktop logo wrapped onto a second line, tablet/mobile contained a large blank gap above photo. Added desktop nonwrapping wordmark and mobile 4:3 / 1:1 right-aligned image compositions, preserving both subjects as design intent; actual new crop must be visually verified. Full-page captures requested at 390, 768, 1440 in the next CI. No artificial image generated.

First Master 3.0 CI run 46346556877: build passed, 18 of 19 tests passed; hover-color assertion failed because the older :is(.primary,button.primary) selector outranked the new rule. Corrected the specificity using the same selector; explicit footer landmark role added. Retest required. No failing test removed.
