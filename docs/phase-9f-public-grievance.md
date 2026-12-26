# Phase 9F — Citizen Public Grievance & Social Sharing

## Included
- Public citizen entry point at `/citizen/escalate`; sign-in is not required to prepare and save a draft.
- Bengali and English post drafts for X, Facebook and Instagram, with district/locality context and optional manually entered official handles.
- Optional private contact details are stored separately and never included in public post text.
- Draft persistence in `public_grievances`, with a non-sensitive public reference code.
- Zod validation, same-origin JSON checks, request-size limits, rate limiting and explicit accuracy/privacy confirmations.
- X and Facebook share-intent links; Instagram uses the device share sheet where available, otherwise copy/paste.
- The app never claims a draft was filed with a government office or published to a social platform.

## Direct API publishing is a separate activation gate
It requires a verified X developer app and user OAuth scopes; a Meta developer app with Facebook Page permissions; an eligible Instagram Professional account connected to a Facebook Page; app review where required; encrypted per-user tokens; OAuth state/PKCE, refresh/revocation; rate limits; publication audit records; and a final human confirmation before each post. No social token belongs in browser-visible environment variables. Do not auto-tag unverified handles.

## Deployment
Apply `drizzle/0017_public_grievances.sql` with the normal migration job and direct/unpooled database URL. Deploy staging first and verify anonymous/signed-in saves, rate limiting, privacy, bilingual output and share intents. Existing payments, advocate and chamber workflows are not changed.
