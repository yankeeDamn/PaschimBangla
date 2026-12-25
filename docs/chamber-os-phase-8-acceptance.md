# Chamber OS Phase 8 — Stabilisation & Security Acceptance

**Status:** Feature freeze active; acceptance not yet passed.  
**Baseline:** `main` at `8cb35d0bf6098250ecece4ce33163a2332f472b2` (2026-12-25).  
**Scope:** Staging and automated verification only. No production data changes.

## 1. Feature freeze

Until every mandatory gate in this document is marked PASS:

- Do not add Chamber OS product features, UI enhancements, integrations, external AI providers, messaging, public discovery, consultation booking, or payment flows.
- Only security fixes, correctness fixes, test coverage, observability that avoids sensitive content, and documentation needed for acceptance are in scope.
- Keep existing citizen, advocate, Super Admin, subscriptions, notice review, and Chamber OS routes compatible.
- Do not run production migrations or alter production data. Any production release requires separate explicit approval.

## 2. Acceptance rules

A gate is PASS only when:
1. Automated tests cover the relevant positive and negative cases.
2. Tests run against an isolated staging/test database, not production.
3. CI is green on the exact candidate commit.
4. Manual staging smoke checks are recorded with date, build SHA, and outcome.
5. No unresolved high/critical security finding remains.

A merge or successful deployment alone is not acceptance. A skipped test is NOT RUN, not PASS.

## 3. Security and functional matrix

| ID | Area | Required checks | Current status |
|---|---|---|---|
| AUTH-01 | Session/API | Unauthenticated requests return 401; wrong global role returns 403; session expiry/revocation blocks access | NOT RUN |
| OWN-01 | Owner isolation | Owner A cannot read, mutate, approve, reverse, export, or infer Owner B's clients, cases, tasks, documents, ledger, notifications, assistant drafts, or reports by changing IDs | NOT RUN |
| ENT-01 | Entitlement | Unverified advocate, unpaid, expired, refunded, or wrong-owner Chamber Pro entitlement is denied on every owner endpoint | NOT RUN |
| MEM-01 | Membership | Invitation is one-time, email-bound, expiry-bound; duplicate/accepted/revoked/expired invitations fail safely | NOT RUN |
| MEM-02 | Suspension/revocation | Suspended/revoked staff lose access immediately, including already-open sessions and direct API requests | NOT RUN |
| MEM-03 | Least privilege | Empty permissions grant nothing; each permission is enforced server-side; global CUSTOMER role is never elevated | NOT RUN |
| ASN-01 | Assignments | Staff see only assigned records; cross-owner assignment and inactive-member assignment fail; reassignment is atomic and audited | NOT RUN |
| DOC-01 | Documents | Owner scope, version integrity, valid state transitions, approved/archived locking, case association ownership, advocate-only approval | NOT RUN |
| LED-01 | Ledger | Integer-paise arithmetic, owner-scoped links, immutable posted entries, exactly-once reversal under concurrency, audit completeness | NOT RUN |
| NOT-01 | Notifications | Owner-only data, idempotent generation, stale-source cancellation, no external delivery, no staff leakage | NOT RUN |
| AI-01 | Legal Assistant | Deterministic user-supplied-input brief only; no external transmission; approval gate; approved draft locked; no invented legal citations | NOT RUN |
| REP-01 | Reports/export | Owner-only aggregate data; CSV formula injection protection; no document content, case notes, or assistant source material in exports | NOT RUN |
| AUD-01 | Audit | Membership, assignment, approval, ledger, export and access changes recorded; sensitive content/tokens are not logged | NOT RUN |
| REG-01 | Platform regression | Citizen login/account sync, advocate login/verification, subscriptions, private notice review and Super Admin workflows remain intact | NOT RUN |
| OPS-01 | Release controls | CI required on PRs; staging acceptance recorded; production untouched pending explicit approval | NOT RUN |

## 4. Known baseline observations requiring remediation or proof

These are review findings from the baseline source, not claims that an exploit has been demonstrated:

1. GitHub reports branch protection disabled for `main`; required status checks are therefore not enforced at the branch level. Enable required CI checks before Phase 8 closure.
2. The membership permission vocabulary includes `clients:create/update`, `cases:create/update`, and `tasks:create/update`, but the current staff workspace is read-only. Do not enable staff writes during stabilisation. Either implement permission-aware write endpoints with tests in a separately reviewed security PR, or explicitly defer those permissions and keep them unusable.
3. The staff workspace chooses a single active membership and rejects multiple active memberships. Tests must cover multiple memberships, suspension, revocation, and entitlement expiry.
4. Assignment changes use a transaction and owner checks; tests must prove the member is active, the target record belongs to the same owner, and the audit record commits or rolls back with the assignment.
5. Route handlers commonly require the global `CUSTOMER` role; verify that this is only the authentication boundary and that Chamber ownership/entitlement is enforced in the service on every request.

## 5. Execution sequence

### Gate A — Automated security tests
- Add isolated database tests for two advocates, multiple staff accounts, and unrelated citizens.
- Exercise every Chamber API with missing session, wrong role, owner mismatch, expired entitlement, suspended/revoked membership, missing permission, unassigned record, malformed input, and duplicate state transition.
- Add concurrent tests for invitation acceptance and ledger reversal.
- Confirm tests clean up fixtures even when assertions fail.

### Gate B — Correctness and regression
- Validate document state machine and version history.
- Validate ledger totals and reversals in integer paise.
- Validate notification idempotency and source changes.
- Validate assistant draft disclaimer, approval and locking.
- Validate report scope and CSV escaping.
- Run the existing full test suite and typecheck/build.

### Gate C — Staging smoke test
Record build SHA and outcomes for:
- Advocate: dashboard, tasks, team, assigned staff, documents, approval, accounts, notifications, assistant, reports/export.
- Staff: active membership, assigned read-only records, denied unassigned records, immediate suspension/revocation.
- Platform: citizen sign-in/account sync, advocate sign-in/verification, subscription entitlement, private notice review, Super Admin.
- Cross-owner checks using two independent test advocate accounts.

### Gate D — Release decision
Phase 8 closes only when all mandatory rows are PASS, CI is green, the staging smoke report is attached, and no high/critical findings remain. Production release remains a separate approval.

## 6. Evidence log

| Date (UTC) | Commit/build SHA | Gate | Result | Evidence / issue |
|---|---|---|---|---|
| 2026-12-26 | Baseline `8cb35d0` | Initial source review | OPEN | Main branch protection disabled; detailed test execution pending |

## 7. Explicit non-goals during the freeze

No live payment integration, external AI/OCR, email/SMS/WhatsApp delivery, public advocate directory, citizen consultation booking, court scraping, external legal database, public document URLs, or production database migration.
