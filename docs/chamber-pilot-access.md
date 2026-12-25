# Chamber Pro pilot access and payment hold

## Payment status

Cashfree remains in sandbox-pending mode until a merchant sandbox account is available and its credentials, webhook verification, duplicate-event handling, failure/cancellation flows, and staging acceptance have been tested. Do not add Cashfree credentials to the repository, browser code, or client-visible settings.

The application only enables checkout when both server environment variables CASHFREE_SANDBOX_APP_ID and CASHFREE_SANDBOX_SECRET are configured. The billing endpoint independently enforces this before creating a purchase row, so an unconfigured checkout cannot leave orphaned pending orders. This does not enable live payments.

## Verified advocate pilot allowlist

Set the Render service environment variable CHAMBER_PILOT_OWNER_EMAILS to a comma-separated list of exact advocate account login email addresses. For the single-advocate pilot, enter only the verified advocate's existing login email, normalized to lowercase.

No payment purchase is fabricated or inserted. Chamber access first requires a verified advocate profile and then accepts either an active paid Chamber Pro entitlement or an exact email match in this server-only pilot allowlist.

The allowlist is checked on every Chamber access request. Removing the email from the Render variable and redeploying/restarting the service revokes pilot access. Existing paid subscription checks remain unchanged for everyone else. Active staff still need an active membership and their explicit assigned-record permissions; the pilot entitlement does not elevate their global account role.

## Operational controls

- Keep the allowlist short-lived and review it regularly.
- Never place this variable in any NEXT_PUBLIC_ environment variable or expose it in client responses.
- Keep production payment processing disabled; do not add live Cashfree credentials.
- Do not bypass advocate verification, staff membership checks, or owner-scoped data access.
- Record the exact allowlisted account and approval in the operator's secure deployment/change log, not in public application logs.
