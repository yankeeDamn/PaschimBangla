# Chamber OS — Pilot implementation plan

## Product objective

Upgrade the existing verified-advocate Chamber Pro workspace into **Chamber OS**, a private practice-management workspace for an advocate and their authorised chamber staff. This is an incremental extension of the existing BanglaTrack/PaschimBangla application, not a parallel app.

## Current baseline (verified in the repository)

- Next.js App Router, TypeScript, Tailwind, Drizzle ORM and PostgreSQL.
- Existing advocate verification and private advocate dashboard.
- Existing chamber_clients, chamber_cases, and chamber_intakes tables in migration 0004_chamber_workspace.sql.
- Existing owner-scoped client/case reads and writes in src/lib/chamber.ts.
- Existing hearing diary and CSV case-log export.
- Existing Chamber Pro subscription gate; sandbox purchase history only.
- Existing private notice review workflow.
- Existing session and role checks in src/lib/access.ts.
- Citizen app, consultation booking, public discovery and Super Admin workflows must remain unchanged unless a separate reviewed change explicitly requires otherwise.

## Pilot guardrails

1. Staging-first. Never run a migration against production as part of implementation or testing.
2. No production database writes, schema changes, deploys, or merges without explicit approval after review.
3. Preserve all existing records, routes, auth/session behavior, subscriptions, advocate verification, citizen account synchronization, and admin workflows.
4. A verified advocate is the chamber owner. Chamber staff are members of that chamber, not global platform administrators or advocates.
5. Every chamber-owned row must be scoped to the chamber owner. Enforce ownership in service/API code and with relational constraints where possible; add cross-tenant negative tests.
6. Staff access is least-privilege and explicitly assigned by the advocate. Default access is none. Revocation takes effect immediately.
7. Clients do not gain access to internal notes, privileged work product, staff tasks, draft documents, billing notes, or other clients' records.
8. Do not send legal documents or personal data to an external AI/OCR/WhatsApp provider without an explicit consent, privacy, retention and vendor review.
9. AI output is an unverified draft only. It must not invent facts, statutes, case citations or legal outcomes. Advocate review/approval is required before sharing or filing.
10. No live payment gateway, paid external service, public consultation booking, public lawyer discovery, or court-site scraping is introduced by this programme.
11. Store attachment bytes only in private object storage with short-lived authorised access after storage, malware, size/type, retention and deletion controls are designed and tested. Do not use public URLs.
12. Record auditable events for membership, access changes, document approvals, exports, and financial entries. Avoid logging document contents or unnecessary personal data.

## Delivery phases and acceptance criteria

### Phase 0 — Baseline and safety
- Confirm current main commit and staging service/database.
- Map existing schema, routes, session roles, subscriptions, backup process and deployment pipeline.
- Add a regression checklist for citizen, advocate, Super Admin, subscriptions and notice review.
- Create a staging migration rehearsal plan and rollback/restore evidence requirements.
- No production changes.

**Exit:** baseline recorded; existing flows have repeatable regression checks; staging environment and backup/restore path are confirmed.

### Phase 1 — Chamber home and daily work
- Upgrade /chamber into a responsive Chamber OS home with counts derived from real records (not sample figures).
- Add a daily agenda, due/past hearing review queue, recent activity and pending tasks.
- Add task records with title, description, due date, priority, status, case/client association, assignee and creator.
- Allow advocate assignment and completion of tasks; keep internal notes private.
- Use Asia/Kolkata for date display and due-date logic.
- Preserve existing client, case, hearing and CSV routes/behavior.

**Exit:** real data drives dashboard; tasks are owner-scoped; date boundary and cross-owner tests pass.

### Phase 2 — Mohori and staff workspace
- Add chamber membership/invitation model linked to a verified advocate owner.
- Support invitation, acceptance, suspension/revocation, and role/permission assignment.
- Initial roles: advocate/owner, chamber manager, mohori, read-only assistant. Keep permissions granular and server-enforced.
- Mohori can manage only assigned clients/cases/tasks and permitted document preparation; cannot approve legal drafts, change advocate identity, manage subscription, or access chamber financial settings unless explicitly granted.
- Add access audit trail and immediate revocation.
- Do not promote staff to global platform roles.

**Exit:** invitation lifecycle works; access matrix is tested for every API; revoked sessions/members lose chamber access; cross-chamber access tests pass.

### Phase 3 — Document Studio
- Add a template library and document records linked to client/case.
- Support editable first drafts, versions, language, status (draft / awaiting advocate review / approved / returned / archived), author and reviewer.
- Populate templates only from confirmed user-entered case data; show missing fields instead of inventing them.
- Add approval and version history. Only advocate or explicitly authorised reviewer may approve.
- Start with text/HTML and printable output; add PDF generation only after content/layout tests.
- Attachment upload is a separate gated sub-phase requiring private object storage and malware/type/size controls.
- Never auto-file or send a legal document.

**Exit:** template and version tests pass; approval permissions enforced; no draft is labelled legally verified; exports are private and audited.

### Phase 4 — Hearing diary and reminders
- Consolidate case hearing dates and task deadlines into one calendar/list.
- Add configurable in-app reminders and a notification inbox; deduplicate reminders and handle changed/cancelled dates.
- Add client-facing reminders only for records the advocate explicitly marks shareable and only after consent.
- Email/WhatsApp delivery remains disabled until the provider is connected and consent, templates, opt-out and delivery logging are reviewed.
- No scraping of court portals. Any official e-Courts integration is separately evaluated for permitted access and source provenance.

**Exit:** timezone, duplicate, changed-date, opt-out and delivery-failure tests pass; in-app reminders work without third-party delivery.

### Phase 5 — Fees, receipts and office ledger
- Add a simple chamber ledger for professional fees, receipts, expenses, balances and payment method/reference.
- Keep ledger entries owner-scoped, immutable after posting except through reversal/correction entries, and auditable.
- Generate numbered printable receipts with clear paid/part-paid/unpaid state.
- Do not treat a ledger entry as proof of bank settlement.
- No payment gateway or auto-debit in the pilot.

**Exit:** totals/reversals/export tests pass; currency uses INR; staff permissions are least-privilege; no live payment integration.

### Phase 6 — Document intake, OCR and voice notes
- First implement secure manual upload/intake workflow after private object storage controls are approved.
- Add OCR as an assistive extraction step with source page/region traceability and human confirmation before saving extracted values.
- Add Bengali/English voice-to-text only after data handling, consent, retention and provider/local-processing review.
- Keep originals unchanged; extracted text and confidence are separately stored.
- Never infer legal facts or overwrite client-entered data.

**Exit:** access, retention, deletion, malware, OCR accuracy-review and consent tests pass; human confirmation is mandatory.

### Phase 7 — Reports and workload
- Add case status, hearing workload, task aging, staff workload and fee/expense summaries.
- Exports must be private, owner-scoped and audited.
- Exclude privileged notes and document contents from general reports.
- Add accessible, mobile-friendly and Bengali/English labels.

**Exit:** report calculations reconcile with source records; no cross-chamber leakage; accessibility and responsive checks pass.

### Phase 8 — Official integrations and pilot hardening
- Evaluate official e-Courts/public case-status sources and permitted API/terms. No scraping or bypassing access controls.
- Any integration must show source, retrieval time and verification caveat; advocate confirms case matching before linking.
- Security review: IDOR, CSRF, session revocation, rate limits, file access, exports, audit integrity, data minimisation and backup/restore.
- Run staging end-to-end pilot with synthetic data and invited test accounts.
- Produce a pilot acceptance report, known limitations, operational runbook and rollback steps.
- Keep public discovery/consultation booking disabled until separate professional-conduct and legal review.

**Exit:** all regression, security, tenant-isolation, accessibility and pilot acceptance checks pass; production release requires a separate explicit approval.

## Core data design principles

- Reuse existing advocate profile and chamber owner identity. Do not create a second advocate account model.
- Add a chamber membership table with owner, member user, status, role and permission set; unique active membership per chamber/member.
- New tasks, documents, ledger entries, notifications and audit records include a chamber owner foreign key and indexes for owner + relevant date/status.
- Use composite foreign keys to ensure linked clients/cases belong to the same chamber.
- Use transactions for invitation acceptance, permission changes, posting ledger entries and document approval.
- Do not expose owner identifiers as authorisation; derive the chamber from the authenticated user and active membership on the server.

## Pilot launch definition

Pilot is ready only when Phases 0–7 are complete in staging, Phase 8's security and pilot checks pass, all existing platform regressions pass, and the owner explicitly approves the production release. The phrase "all phases complete" must never be used while any exit criterion is unverified.
