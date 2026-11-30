# Architectural Intelligence / Editorial Luxury

First isolated migration of the home page, not a production release.

- Preserve original hero photograph, existing course and service routes, platform and contact links, account and cart providers, and the published portfolio asset selection.
- New home sections use CSS Modules instead of the previous global home selectors, so no new global override sheet is imported. Existing internal pages still need the legacy styles; do not delete them blindly.
- Move from repeated cards to editorial split compositions, typography, line-based course navigation, full-width photographic portfolio and plain CTA.
- Respect reduced motion, off-screen and hidden-tab animation suspension. Portrait works are 9:16.
- Remaining work: visual check of real images/crops and nav at desktop/mobile widths; migrate about, courses and program details, services, portfolio collections, FAQ and account to shared primitives; remove obsolete global selectors and CSS imports only after checking all consumers; validate build, navigation, search, cart, login, registration, and order integrations before merge.
- No Supabase changes, no production deployment, no price/content schema changes.
