# Phase 9E — Bengali + English experience

## Scope delivered
- Added a shared English/Bengali preference (banglatrack-language) with an accessible language control.
- Language selection is synchronized between the citizen app and private advocate/staff workspaces in the same browser and persists across visits.
- Added reviewed, plain-language Bengali labels for the advocate dashboard, availability panel, and staff task/case workspace.
- Citizen app keeps its existing fuller bilingual content and now reads/writes the shared preference.
- Public services content continues to present Bengali alongside English so important service labels remain discoverable.

## Translation and legal-content safeguards
- This phase translates interface labels and short navigation/help copy only.
- Client-entered names, case titles, notes, hearing data, uploaded or generated documents, notice text, and legal source material are not translated or modified.
- No automatic translation service, external AI provider, OCR, or third-party transmission is introduced.
- Do not translate statutes, case citations, court orders, legal notices, or filing-ready text without a qualified Bengali legal-language review and explicit owner approval.
- Preserve official names, case numbers, dates, amounts, statutory section references, and party names exactly.
- When a Bengali equivalent is uncertain, retain the established English legal term and explain it in plain Bengali rather than inventing a translation.

## Accessibility and persistence
- Language control uses native buttons, aria-pressed, a labelled group, visible keyboard focus, and a compact mobile layout.
- The document language attribute is updated to en or bn when the preference changes.
- Preference storage is local to the browser; no language preference or personal data is sent to the server.
- If browser storage is unavailable, the current page can still switch language for the active session.

## Acceptance checklist
- [ ] Citizen app restores the previous language after refresh and shares the selection with advocate/staff workspace.
- [ ] Advocate dashboard and availability labels switch without changing account, subscription, or consultation state.
- [ ] Staff workspace labels switch without changing assignment, permissions, or task state.
- [ ] Bengali font rendering, line wrapping, focus visibility, and controls are usable on small Android screens and desktop.
- [ ] User-entered legal content remains byte-for-byte unchanged when switching language.
- [ ] Verify legal terminology with a qualified Bengali legal-language reviewer before expanding translations to legal workflows.
- [ ] Existing authentication, verified advocate entitlement, staff permission checks, owner isolation, citizen private records, payment sandbox hold, and public discovery/booking restrictions remain unchanged.

## Explicit exclusions
No schema migration, API contract change, live payment activation, public advocate discovery/booking, legal-content auto-translation, external translation provider, or production deployment.
