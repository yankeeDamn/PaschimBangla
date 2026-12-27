# BanglaTrack Super Admin, API, Database & Permissions Audit

**Audit type:** Read-only source review  
**Repository:** `yankeeDamn/PaschimBangla`  
**Reviewed ref:** `main` at PR #99 base SHA `5e2a28a91340d621a7c4b485f0ba753cf8a96d42`  
**Date:** 2026-12-28  
**Status:** Initial source audit; runtime/security tests NOT RUN  
**Scope rule:** Feature freeze. No production data changes, migrations, deployment or new product features.

## Executive summary

The codebase has a sound foundation in several places: page/API role guards, strict resource allowlisting, Zod input schemas, server-side session lookup, same-origin request checks, database constraints, and transactional flows for selected sensitive operations.

The main Super Admin directory editor is not yet a complete content-governance system. Its generic CRUD write path does not record audit events, does not use record revisions for concurrent edits, and permits permanent deletion. Public-service action guides lack record-level source/verification metadata. Advocate administration provides approval and existing-listing linking, but the inspected admin workflow does not provide a full profile lifecycle (edit, reject, suspend/reinstate). Privacy request handling is explicitly a manual queue.

No exploit is confirmed by this source review. All risks below require staging tests and/or focused code review before being described as exploitable.

## 1. What already works

### Authentication and authorization
- `src/lib/access.ts`: `requirePage` redirects unauthenticated users to login and wrong-role users to their role home. `requireApi` returns 401 for unauthenticated requests and 403 for a wrong role.
- `src/app/admin/page.tsx` and the inspected admin subpages call `requirePage("SUPER_ADMIN")`.
- `src/app/api/admin/route.ts`, `src/app/api/admin/[resource]/route.ts`, `src/app/api/admin/import/route.ts`, and `src/app/api/admin/lawyers/route.ts` call `requireApi("SUPER_ADMIN")`.
- `src/proxy.ts` protects the `/admin` and `/dashboard` page route families. This is defence in depth; API/server-action authorization remains essential.

### Directory editor and API
- `src/components/admin.tsx`: admin UI sections for state governance, districts, police jurisdictions, stations, assembly seats/MLAs, action guides, bulk import and advocate approvals.
- `src/components/admin-editor.tsx`: add/edit forms for those resource types.
- `src/app/api/admin/[resource]/route.ts`: resource allowlist, request parsing and POST/PATCH/DELETE handlers.
- `src/lib/admin-store.ts`: per-resource persistence with Zod schemas.
- `src/lib/forms.ts`: strict object schemas, URL, phone, email, coordinate, map key, guide-step and document-list validation.
- `src/lib/imports.ts` and `src/app/api/admin/import/route.ts`: CSV/JSON parsing, preview/commit, row validation, revision hash and serializable transaction.
- `src/app/admin/jurisdictions/page.tsx`: draft/verified/published transitions, revision check and audit event for jurisdiction mappings.
- `src/app/admin/representatives/page.tsx`: representative editing, source evidence, draft reset on edit, revision check and audit events.

### Other administration areas
- `src/app/admin/source-review/page.tsx`: source review queue with confirmation/revision decisions.
- `src/app/admin/privacy/page.tsx`: privacy request metadata queue. The page explicitly states fulfilment is not automated.
- `src/app/admin/finance/page.tsx`: sandbox orders, aggregate totals, sandbox refund action and recent audit events.
- `src/components/lawyer-approvals.tsx` and `src/app/api/admin/lawyers/route.ts`: pending application review, approval and optional linking to an unclaimed matching listing.

## 2. Initial gap and risk register

Severity is a prioritisation for remediation, not a statement that exploitation has been demonstrated.

| ID | Priority | Finding | Evidence | Required action |
|---|---|---|---|---|
| ADM-01 | P1 | Generic directory CRUD writes are not recorded in platform audit history. | `src/lib/admin-store.ts` `persist`/`remove`; `src/app/api/admin/[resource]/route.ts` | Add atomic audit events for create/update/delete with actor, resource, record ID, event, timestamp and safe before/after metadata. Never log secrets or personal case content. |
| ADM-02 | P1 | Generic CRUD updates have no optimistic revision check; stale edits may overwrite a newer change. | `src/lib/admin-store.ts`; main tables generally have updated_at but no revision column | Add revision/conditional-update semantics or another safe conflict strategy and concurrency tests. |
| ADM-03 | P1 | Main directory deletion is permanent and can cascade through dependent directory data. | `src/components/admin.tsx`; `src/lib/admin-store.ts`; FK cascade definitions in `src/db/schema.ts` | First add dependency/impact preview and audit. Prefer archive/disable for public records. Do not change deletion semantics until existing data and routes are tested. |
| ADM-04 | P1 | Action guides have no per-guide source, source-checked date, verification status or review expiry. | `action_guides` in `src/db/schema.ts`; `schemas.guides` in `src/lib/forms.ts` | Add a source-governance model only after schema/migration review; preserve existing guide snapshots and current public behavior. |
| ADV-01 | P1 | Advocate admin lifecycle is incomplete in inspected UI/API: approve/link exists, but reject, profile correction, suspend/reinstate and lifecycle history are not exposed. | `src/components/lawyer-approvals.tsx`; `src/app/api/admin/lawyers/route.ts`; `src/lib/lawyer-service.ts` | Design safe state transitions and reason capture; ensure suspended advocates lose access immediately; test existing listing links and consultations. |
| ADV-02 | P1 | Database supports SUSPENDED advocate status, but no corresponding Super Admin workflow was found in the inspected route/service. | `lawyer_status` enum in `src/db/schema.ts`; `approveLawyer` only verifies/links | Confirm all current status consumers and add controlled lifecycle actions with transactional audit only after tests. |
| GOV-01 | P2 | State/district/police/MLA directory fields can be edited but do not carry consistent source provenance and review status. | `state_governance`, `districts`, `police_jurisdictions`, `police_stations`, `mlas` schema; generic editor | Establish source/evidence and checked-on fields per record or linked evidence table; keep unverified content visibly distinguished. |
| PUB-01 | P2 | Action guide content is editable, but no admin-level workflow for draft/review/publish/archive is present in generic editor. | `guides` schema and editor | Add controlled publication lifecycle after migration and backward-compatibility plan. |
| SRC-01 | P2 | Source review is a predefined source register and does not automatically bind every editable directory record to its source decision. | `src/app/admin/source-review/page.tsx`; `src/lib/source-decisions.ts` | Connect source review to record identity/revision; stale or edited records must lose verified status. |
| PRIV-01 | P2 | Privacy requests are visible but cannot be resolved/fulfilled from the admin workflow; the page says processing is manual. | `src/app/admin/privacy/page.tsx` | Document manual operational procedure, owner, response deadlines, evidence and safe completion state. Avoid automatic erasure before retention/legal-hold rules are reviewed. |
| AUD-01 | P1 | Audit table records actor, subject, event and time only; it has no structured resource, revision or change summary. | `platform_audit` in `src/db/schema.ts` | Define privacy-safe audit schema and retention/access policy. Do not store full sensitive payloads. |
| SEC-01 | P1 | Source review has not yet verified every server action/API and negative permission path. | Partial source review only | Inventory every route/action and test unauthenticated, CUSTOMER, verified advocate, suspended advocate, chamber staff and SUPER_ADMIN cases. |
| SEC-02 | P1 | No complete evidence of citizen ownership and cross-chamber isolation tests was established in this admin-focused review. | Existing Chamber OS docs contain NOT RUN gates; test search surfaced a DB integration test that skips without TEST_DATABASE_URL | Run two-citizen/two-advocate/two-staff negative tests against isolated PostgreSQL. |
| OPS-01 | P1 | CI workflows are defined, but exact run evidence for PR #99 was not returned at review time; branch protection, deployment and backup/restore state remain unverified. | `.github/workflows/check.yml` runs migration, seed twice, typecheck, tests, build and health/readiness checks; `.github/workflows/platform-acceptance.yml` runs Chromium browser acceptance. Workflow-run lookup for the audit PR returned no runs. | Confirm CI results on the exact candidate SHA, enable required branch checks, verify staging SHA and rehearse backup/restore before release. |

## 3. Database inventory (admin-relevant)

| Table | Purpose / observed fields | Governance concern |
|---|---|---|
| `users` | Accounts, email, password hash, global role | Role and account lifecycle require restricted admin access; never expose password hashes. |
| `sessions` | Hashed session token, user, expiry | Verify expiry, revocation and account suspension behavior. |
| `state_governance` | State name, CM, Governor, helplines | No source/review metadata. |
| `districts` | District, division, HQ, DM contacts, portal URL, map key | No per-field source or review status. |
| `police_jurisdictions` | District, jurisdiction, designation, officer/contact | No source/review metadata. |
| `police_stations` | District/jurisdiction, station contacts, PINs, coordinates | No source/review metadata; destructive parent deletion needs impact review. |
| `mlas` | Constituency number/name, MLA, party, contact | No source/review metadata or election/term lifecycle. |
| `action_guides` | Category, title, steps, required documents, timeline | No source URL, verification state or checked date. |
| `customer_trackers` | Citizen-owned tracker and guide snapshot | Preserve ownership and snapshots; avoid accidental cascade/deletion. |
| `lawyers` | Advocate account link, Bar Council ID, practice, location, fee, status | Status includes PENDING/VERIFIED/SUSPENDED; admin lifecycle is incomplete in inspected workflow. |
| `legal_consultations` | Citizen, advocate, tracker, summary, schedule and status | Sensitive data; verify owner checks and retention. |
| `civic_representatives` | Locality, role, seat, name/contact, source, checked date, status, revision, notes | Better provenance model; confirm locality references and revision checks. |
| `locality_jurisdictions` | Locality-to-authority mapping, evidence, status, revision | Stronger status/revision constraints; validate exact locality and published uniqueness. |
| `platform_audit` | Actor, subject, event, timestamp | Too generic for full change accountability; protect from tampering and sensitive payloads. |
| `platform_purchases` | Owner, product, amount, state, dates | Finance page is sandbox; ensure all payment/refund operations remain sandbox-only until separately approved. |
| Chamber tables | Clients, intakes, cases, members, invitations and related operational records | Require owner-scoped reads/writes, least privilege, immediate revocation and cross-tenant negative tests. |

This is the admin-relevant inventory from the schema sections inspected, not a complete inventory of every table or migration.

## 4. Permission model observed

- Global roles in `src/lib/model.ts`: `SUPER_ADMIN` and `CUSTOMER`.
- Advocate accounts are represented through a `lawyers` record linked to a normal `CUSTOMER` user, not a separate global role.
- `requireApi("CUSTOMER")` alone is not proof of advocate entitlement; privileged advocate services must additionally call verified-owner checks.
- Chamber staff are ordinary CUSTOMER accounts with chamber membership and explicit permissions. They must never be elevated to a global role.
- Super Admin endpoints must enforce server-side checks even when pages are hidden or protected by proxy middleware.
- The source review has not yet completed endpoint-by-endpoint checks for every chamber, citizen, advocate, finance and privacy action.

## 5. Security test matrix required

| Test | Expected result |
|---|---|
| No session calls every admin API | 401 |
| CUSTOMER calls admin API/server action | 403 or redirect; no mutation |
| Advocate account calls admin API | 403; advocate status does not grant global admin |
| Stale admin editor submits after another edit | Conflict response; no silent overwrite |
| Main CRUD create/update/delete | Exactly one safe audit event committed atomically |
| Delete district with dependent records | Explicitly blocked or impact-confirmed; no unnoticed data loss |
| Advocate pending/suspended account accesses advocate-only APIs | Denied |
| Suspended/revoked chamber staff uses an existing session | Denied immediately |
| Chamber A requests Chamber B client/case/document by ID | Denied with no data leakage |
| Citizen A reads/updates Citizen B tracker or case | Denied |
| Forged origin/cross-site mutation | Rejected |
| Malformed/oversized import | Rejected without partial writes |
| Duplicate/concurrent import or approval | Conflict/serialisation handling; no duplicate or partial state |
| Privacy erasure request with retention hold | Not auto-deleted; routed for controlled review |
| CSV exports with formula-like cells | Escaped; no spreadsheet formula execution |

## 6. Remediation order (feature-freeze compliant)

1. **P0/P1 security verification:** complete route/action inventory, role/ownership/tenant negative tests, session revocation, rate-limit and origin tests.
2. **Admin accountability:** atomic audit logging and optimistic concurrency for generic directory CRUD.
3. **Data safety:** deletion impact preview and archive/retire strategy; no destructive behavior change before rehearsal.
4. **Public-data governance:** evidence/source, checked date, review state and publication lifecycle for guides and government/police data.
5. **Advocate lifecycle:** review, reject, correct, suspend/reinstate and audit with reason, without public discovery or booking activation.
6. **Privacy operations:** documented request triage, response, retention and closure workflow.
7. **Quality:** unit/integration/browser regression, accessibility, Bengali/English, mobile, dependency/secret scan.
8. **Operations:** CI required checks, isolated staging, backup/restore rehearsal, migration dry run and final go/no-go report.

## 7. Release gates

- No unresolved critical/high security findings.
- All authorization and tenant-isolation negative tests pass.
- Typecheck, full tests and production build pass on the exact candidate SHA.
- Staging smoke test covers citizen, advocate, chamber staff and Super Admin.
- Backup restore and migration rehearsal evidence is recorded.
- No live payment, production migration or production deployment without separate explicit owner approval.

## 8. Limitations and next evidence

This report is based on source files fetched from the repository. It does not claim that CI currently passes, that branch protection is enabled, that staging matches main, that production is healthy, or that any vulnerability has been exploited. The repository contains CI and browser-acceptance workflows, but no run was surfaced for the audit PR commit when checked. It does not inspect live Neon data, Render configuration/secrets, runtime logs, deployed HTTP behavior or an independent penetration test. Those checks are required before final security acceptance.
