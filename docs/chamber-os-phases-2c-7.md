# Chamber OS — Phases 2C–7 implementation sequence

This document tracks the remaining private-practice modules after Phase 2B staff workspace integration. Each module is delivered in a separate reviewable pull request, with staging-only migration rehearsals and independent acceptance evidence.

## Non-negotiable release controls

- All work targets staging first. Do not run migrations or data writes against production.
- No production deploy, merge-to-release, or production migration without separate explicit owner approval.
- Preserve citizen app, advocate verification, session/role behavior, Super Admin, subscription and private notice-review flows.
- Resolve the chamber from the authenticated owner or active membership on the server. Never trust a submitted owner/chamber ID.
- Staff remain ordinary CUSTOMER accounts. Enforce explicit permission checks on every read and write; empty permissions mean no access.
- Every chamber query and mutation is owner-scoped. Test cross-chamber IDOR, suspended/revoked members, expired entitlements and immediate revocation.
- Use transactions for state changes and audit events. Never log legal-document contents, AI prompts, secrets or financial personal details.
- No third-party delivery, AI, OCR, object storage or payment provider without explicit consent, privacy/retention review and separate approval.

## Delivery sequence

### Phase 2C — Mohori Workspace completion
- Finish assigned client/case/task access with server-enforced permission matrix.
- Add only narrowly scoped staff create/update operations where the permission vocabulary explicitly allows them.
- Keep member/invitation/permission administration owner-only.
- Add tests for read/write matrix, unassigned records, cross-owner IDs, suspension/revocation, subscription expiry and staff access to owner-only routes.
- Use transactions for assignment changes plus audit records.
- Acceptance: no staff API can bypass assignment or permission checks; revocation takes effect on the next request.

### Phase 3 — Document Studio
- Private templates and document records linked to owner, client and optional case.
- Draft/version history; statuses draft, awaiting advocate review, approved, returned and archived.
- Explicit source fields and missing-field warnings; never fabricate case facts, statutes or citations.
- Advocate approval is mandatory before a document can be marked approved.
- Text-first editing and printable output. No external AI, public attachment URLs, auto-send or auto-filing.
- Attachment storage remains deferred until private storage, malware scanning, access expiry, size/type limits, retention and deletion are separately reviewed.
- Acceptance: version and approval permissions tested; exports are private and audited.

### Phase 4 — Notifications
- In-app notification inbox for hearing changes, due hearings and task reminders.
- Deduplication, timezone-safe scheduling, cancellation/change handling and read/archive state.
- Use Asia/Kolkata for display and due-date rules.
- Email, SMS and WhatsApp remain disabled until consent, opt-out, templates, vendor and delivery logging are approved.
- Acceptance: duplicate, changed-date, cancelled-date, opt-out and failure-path tests pass.

### Phase 5 — Fees & Accounts
- Owner-scoped INR ledger for professional fees, receipts, expenses and balances.
- Posted entries are immutable; corrections use linked reversal/correction entries.
- Numbered printable receipts with paid, part-paid and unpaid states.
- Payment method/reference are recorded as user-entered information; ledger entries do not claim bank settlement.
- No payment gateway, auto-debit or staff financial access by default.
- Acceptance: totals, reversals, receipt numbering, exports and financial permissions reconcile in tests.

### Phase 6 — AI Legal Assistant
- Draft-only assistance for summarisation, issue spotting and first-draft preparation using only user-provided material.
- Clear source/provenance display, missing-information prompts and explicit uncertainty.
- No invented facts, statutes, case citations, authorities or guaranteed outcomes.
- Advocate review/approval before any draft is shared or filed.
- No external model/provider or transmission of personal/legal data until explicit opt-in, vendor/privacy/retention review and separate approval. No default external AI calls.
- Acceptance: refusal/uncertainty, prompt-injection, source-grounding, privacy and approval tests pass.

### Phase 7 — Reports & Analytics
- Case status, hearing workload, task aging, staff workload and fee/expense summaries.
- Reconcile totals to source records; filter by date/status without leaking other chambers.
- Exclude privileged notes, draft contents and unnecessary personal data.
- Private owner-scoped exports with audit events and Bengali/English accessible labels.
- Acceptance: reconciliation, tenant isolation, export access and responsive/accessibility checks pass.

## Required PR evidence for every module

1. Scope and data-flow note, including personal/legal data handled.
2. Migration SQL and Drizzle schema changes reviewed together; no migration is run by CI against production.
3. Server-side authorization matrix and negative tests.
4. Unit/API tests plus browser acceptance for affected flows.
5. Staging migration rehearsal on a backed-up staging branch, with rollback/restore evidence.
6. Citizen app, advocate, staff, Super Admin, subscription and notice-review regression results.
7. Known limitations and explicit statement of whether any external provider is invoked.

## Status

- Phase 2B Mohori assigned-workspace foundation: merged.
- Phase 2C permission-aware staff operations: next.
- Phase 3 Document Studio: pending.
- Phase 4 Notifications: pending.
- Phase 5 Fees & Accounts: pending.
- Phase 6 AI Legal Assistant: pending.
- Phase 7 Reports & Analytics: pending.

A module is not complete merely because its navigation or screen exists. It is complete only after its authorization, data handling, tests and staging acceptance criteria pass.
