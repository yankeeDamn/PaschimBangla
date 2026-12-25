# Chamber OS Phase 2 — membership and invitation foundation

## Scope
This change establishes the private chamber membership control plane. It does not yet grant staff access to client, case, task, document or financial records; those routes must be migrated to permission-aware owner resolution in a separately reviewed follow-up before staff workspace access is enabled.

## Security model
- A verified advocate with an active Chamber Pro entitlement remains the chamber owner.
- Staff use their own ordinary CUSTOMER account. No global role is changed and no staff account is promoted to advocate or platform administrator.
- Invitations are addressed to an existing account email, expire after seven days, are single-use, and store only a SHA-256 token hash.
- Acceptance requires an authenticated account whose normalized email exactly matches the invitation.
- Invitations are manually shared by the owner. No email/WhatsApp provider is invoked.
- Membership roles are CHAMBER_MANAGER, MOHORI and READ_ONLY_ASSISTANT. Permissions are explicit; the default is an empty set for every role.
- Membership status is ACTIVE, SUSPENDED or REVOKED. Server-side chamber APIs must check ACTIVE status and permission on every request before staff access is enabled.
- Owner-scoped unique keys and queries prevent membership administration across chambers.
- Invitation acceptance, membership changes and invitation events are audited without recording tokens or sensitive content.

## API
- GET /api/chamber/members — owner-only member and invitation metadata; never returns token hashes.
- POST /api/chamber/members — owner-only invitation creation; returns the raw token once for manual sharing.
- PATCH /api/chamber/members — owner-only role, permission and status update.
- DELETE /api/chamber/members — owner-only pending invitation revocation.
- POST /api/chamber/invitations/accept — signed-in invitee accepts a matching invitation.

## Permission vocabulary
clients:read/create/update; cases:read/create/update; tasks:read/create/update; documents:prepare/approve; ledger:read/manage; members:manage.

No role automatically receives permissions. The advocate explicitly chooses each permission during invitation and may change them later.

## Staging acceptance checklist
- Rehearse migration 0011 only on a backed-up staging branch.
- Test owner verification and active subscription gates.
- Test existing-account requirement, email mismatch, expired/revoked/replayed tokens, duplicate invitations, duplicate memberships and revoked-member reactivation.
- Test that a staff account cannot list/create/revoke invitations or change another member's permissions.
- Test cross-chamber IDOR and immediate suspension/revocation on every staff API before enabling workspace access.
- Verify audit events and ensure token values never appear in logs or database.
- Citizen app, advocate verification, subscriptions, notice review and Phase 1 tasks regression tests must pass.
- Production schema, data and deployment remain untouched; production release requires separate explicit approval.
