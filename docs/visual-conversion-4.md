# MULTUM Visual Conversion Engine 4.0 — implementation register
Base: main 5d8873e3d89408369bf13c5fd6ddd24ff2b64069. Branch: design/visual-conversion-4. Scope WEBSITE only; no production publication without separate release authorization. Existing Master 3.0 merge includes tested color, type, geometry, attention, cognitive grouping and parallel portfolio. Vercel 100/day quota previously rejected new deploy; do not attempt repeated deployments or change billing.
## Inputs
MULTUM_Visual_Sales_Pack(1).zip contains MULTUM_Visual_Conversion_Master_Prompt.txt (4.0), MULTUM_Visual_Sales_Bible.docx and MULTUM_Web_Designer_Brief.docx. Designer Knowledge Pack (2) is byte-identical to prior pack (1); standalone brief and repeated labs/tokens match prior versions. Matrix of 30 modules treated as applicable mechanisms, hypotheses or standards, not 30 required effects. No unverified results claimed.
## Baseline visual review
Downloaded real CI artifact 15344407792 of commit ef8ec527ebc476f51b47b55dc1e2a9ab1373a567 (same tree as main). Examined 390/768/1440 hero captures: approved text and two actions; both faces visible; desktop wordmark single line. Preserved hero and living portfolio. No need to redesign from scratch.
## Findings and changes
- Catalog: formerly two cards plus custom spanning both; descriptions and pricing not comparable by structure. Three parallel comparable programs, consistent factual labels and equal action hierarchy; Sage/Forest/Lavender preserved; symbolic Intelligence Arc with no numerical claims. Responsive one-column layout below 1024.
- Program/detail: limited approved course data; do not invent duration, module count, teacher, delivery or credentials. Reuse exact catalogue descriptions and prices; fit text framed as goals, not admission requirements. Add transparent next steps and conditional pricing note. Explicitly no payment; manager confirms terms.
- Cart: use existing AddCourseButton, preserved state, clear selected action text, no cart/order logic changes. Custom discount note conditional on minimum course count.
- Services: price scope and next step near the heading; count visible results; one shared footer landmark, preserve order form.
- No portfolio or hero replacement, no change to course names/prices, Supabase, auth, Telegram, platform, Instagram.
## Six-layer screen maps (hypotheses, not measurements)
| Screen | Goal / dominant | Brand signal | Evidence / action | Barrier / metric |
|---|---|---|---|---|
| Hero | Understand company / MULTUM AI | Signal / real photo | approved hero / choose training | confusion / 5-second comprehension |
| Courses | Compare choices / 3 equal panels | Sage, Forest, Lavender / arc | existing descriptions and prices / details | uncertain fit / correct choice and explanation |
| Detail | Understand cost and scope / title and price | Signal | actual catalogue / add to cart | uncertain terms / price comprehension, completion |
| Portfolio | See visual capabilities / moving work | typography, existing work | existing visual concepts / gallery | distraction / find relevant work, reduced motion |
| Services | Find scope / category & prices | visual signature | existing service scope / quote | hidden cost / selection and confirmed requests |
| Form/cart | Submit / task and total | Signal | confirmation number from API / request | uncertainty / errors and completion |
## Matrix applied
12 Attention, 13 Memory, 14 Recognition (arc), 15 Trust (transparent information), 17 Price, 18 Decisions, 20 Creativity (preserve living portfolio), 25 Area, 29 Typography, 30 Accessibility. Other modules retained from Brand OS or not applicable to this stage. No independent effect sizes. 19 Learning applies to future platform, not edited.
## Measurement audit
Existing FunnelConsent records allowlisted event name only, gated on yes consent, deduplicated per JS document lifetime, not unique visitors. Existing training form has no confirmed funnel event; service form sends order_open/order_confirmed. No additional tracker or API changes; cannot infer unique visitor conversion or course funnel from these counters. Define event semantics and privacy review separately before instrumentation.
## Verification
Existing 19 automated tests on baseline PASS. New comparison/detail test and 390/768/1440 screenshots added. New tests, deployment, actual screenshot review, live auth and delivery, WCAG full audit and field CWV NOT TESTED until evidence. No actual customer requests. No new claims of course outcome beyond supplied catalog. Research sources in Bible retained as rationale; new primary source review and audience study not performed in this iteration.

## Stage 2: visual acceptance and service detail
Run 46349333475: 20/20 browser tests PASS, 57 HTML pages and 1803 local references. Downloaded artifact 15344884323 and visually reviewed actual 390/1440 catalog screenshots. Identified shifted comparison rows due to wrapping custom title and excessive gap after the comparison. Corrected shared rows using CSS subgrid with fallback, larger price labels and section bottom rhythm. Full-page captures show sticky nav at captured scroll offset; not an independent layout regression. Service examples now display actual catalogue scope and starting price; examples without images are text rows, not simulated cases. Added transparent cost and request-process sections, preserved endpoint and existing form behavior. New service route/browser/screenshot checks required; no real requests. No production merge.

## Stage 3: Product clarity and safe request retry
Run 46349922175 completed successfully (verify exact count from logs). Account questionnaire now labels progress, explains multiple choice, groups options, clarifies auth/password rules, supports password visibility, improves empty purchases state. Cart and training form show three task stages, conditional savings, grouped contact fields, receipt and accessible progress. Existing cart price calculations and auth APIs retained. Service retry uses immutable payload with existing request ID and requires a returned number before confirmation, matching training retry behavior. No backend/auth/database/payments or new tracking. Browser checks added for these states; current candidate not yet accepted. Existing account-history PR #10 remains separate and unpublished.
