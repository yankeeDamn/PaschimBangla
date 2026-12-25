# Chamber OS Phase 2B — assigned staff workspace

## Scope
- Adds owner-scoped client, case and task assignment tables.
- Adds an owner-only assignment API.
- Adds a private staff workspace showing only records assigned to the authenticated active member and covered by explicit read permissions.
- Revalidates active membership, verified advocate ownership and live Chamber Pro entitlement on each staff workspace request.
- Case notes, financial records, document drafts and approval actions are not exposed.
- Staff remain ordinary CUSTOMER accounts.

## API
- GET /api/chamber/assignments — owner-only assignment management data.
- POST /api/chamber/assignments — assign a client, case or task to an active member.
- DELETE /api/chamber/assignments — remove an assignment.
- GET /api/chamber/staff-workspace — active member's assigned-only workspace.

## Security
- Composite foreign keys bind each assignment to the same chamber owner and member.
- The assignment API derives owner from the signed-in advocate; request bodies cannot choose an owner.
- Staff workspace resolves membership from the signed-in user, rejects inactive or ambiguous memberships, and checks the live subscription/verification gate.
- Queries filter by chamber owner and authenticated member ID.
- Only clients:read, cases:read and tasks:read reveal the corresponding assigned records.
- Suspension or revocation blocks access on the next request.

## Staging acceptance
- Rehearse migration 0012 only on a backed-up staging branch.
- Verify owner assignment endpoints reject staff and unrelated accounts.
- Verify cross-owner record IDs cannot be assigned.
- Verify members see only records assigned to them.
- Verify missing read permissions return empty collections.
- Verify suspension/revocation immediately blocks workspace access.
- Verify subscription expiry or advocate verification removal blocks access.
- Run typecheck, unit tests, browser acceptance and citizen/advocate/admin regressions.
- No migration is applied and no production deployment or data change is performed by this PR.
