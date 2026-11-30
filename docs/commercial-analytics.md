# MULTUM Commercial Analytics — staged contract

Status: client pilot only. Existing production endpoint multum-funnel still receives the legacy {event} payload. No production schema or endpoint has been changed; no new event payload is sent over HTTP.

## Registry

page_view, view_item_list, view_item, select_item, advisor_started, advisor_completed, demo_started, demo_completed, add_to_cart, application_started are client observations. demo_completed denotes an attempt submitted to self-review, not mastery. application_response_confirmed denotes a client-observed successful response, not the authoritative generate_lead event. generate_lead, purchase, refund, enrollment_created and achievement events must be emitted by trusted server transactions only; not implemented here.

Each event has a UUID, schema version, ISO timestamp, website source, consent-gated per-tab session ID, allowlisted product ID, nullable campaign/experiment/variant IDs and allowlisted properties. No raw URLs, answers, draft text, contact fields, order IDs or receipt numbers in the event. A local deduplication key never enters its payload. Revocation clears the session ID and in-memory deduplication. The browser event is ephemeral, not a durable queue. The existing separate UTM order consent is unchanged; do not infer a campaign from unverified UTMs.

## Transport and dashboard gate

Before enabling a new transport: inspect the real endpoint, data schema, rights and retention with the automation agent; implement authenticated/validated ingestion in an isolated test environment, idempotency by event_id and trusted server-confirmed lead deduplication by internal order ID. No anonymous read access; validate all fields and rate-limit. Keep the legacy adapter until reconciliation is verified. Dashboard denominators: unique consented sessions, not unique people; confirmed leads are server facts, not clicks or HTTP attempts. No claims about conversion uplift or operational metrics until real data exists. No new database, migration, deployment or production traffic in this change.
