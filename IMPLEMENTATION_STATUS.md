# DentiAI implementation status

Updated: 2026-11-28

## What was changed in this update

1. **Authenticated cross-device persistence (Django API):** `AppContext` now loads bookmarks, today's oral-care routine, appointment preparation notes, and notifications from authenticated backend endpoints. Routine and appointment-note edits are sent back to the backend; bookmark toggles and notification read state call their API endpoints. Previous account-specific state is cleared while a different account is loaded.
2. **Appointment booking safeguards:** the clinic finder requires an authenticated non-guest patient, includes the auth token, validates required fields and a real clinic identifier, and no longer reports a booking as successful when the server is unreachable. The Django booking endpoint now requires authentication and a `patient` role.
3. **Clinic directory honesty:** the clinic finder no longer silently uses the bundled fake clinic list when the backend is unavailable. The map frame is centered from the selected backend clinic coordinates instead of a hard-coded New York location. Search no longer advertises mock clinics as directory results.
4. **Demo data cleanup:** removed the quick-fill demo account credentials from the login screen and removed several fabricated user progress/rating defaults.
5. **Local development routing:** Vite now uses port `5173` and proxies both `/api` and `/ws` to Django. The WebSocket client uses same-origin routing so the proxy/reverse proxy can forward it.
6. **Validation performed:** JavaScript/JSX syntax parsed successfully for 43 frontend source files; Python syntax compilation passed for 28 backend Python files.

## Feature status against the requested 18-phase brief

| Area | Status | Notes / blocker |
|---|---|---|
| Existing project inspection | Partial complete | Source tree and configuration reviewed; runtime integration still needs full tests. |
| React frontend | Existing + targeted fixes | Many screens exist; complete button-by-button E2E testing not performed. |
| Django REST backend | Existing + targeted fixes | Many endpoints exist; all endpoint contracts and permissions still need tests. |
| Authentication | Partial | Existing token auth; email verification, reset flow, account lifecycle and exhaustive RBAC tests remain. |
| Four roles | Partial | Screens and server role checks exist; full object-level permission matrix is not verified. |
| MongoDB-first architecture | **Not complete** | Django ORM/relational DB remains the source of truth for many records. MongoDB is used only by selected services. This needs a planned schema migration and cutover. |
| Learner persistence | Partial | Some backend progress endpoints exist; some challenge/quiz/learning state still needs durable backend integration. |
| Patient persistence | Partial | Routine and appointment prep notes now sync to authenticated backend endpoints; those endpoints still persist through Django ORM. Other patient data needs full audit. |
| Gemini chatbot | Partial | Backend service exists; valid API key, live requests, error/rate-limit tests, and Tamil/Hindi/Tanglish evaluation are required. |
| Grounded dental RAG | Not complete | Trusted source ingestion, retrieval pipeline, citation verification and evaluation are not complete. |
| Real clinic finder | Partial | Mock fallback removed; verified clinic data source/provider is not connected. |
| Appointment booking | Partial | Patient auth and no-fake-success behavior added; concurrency/atomicity and rollback tests remain. |
| Doctor dashboard | Partial | Existing UI/API; full patient authorization, clinical workflows and audit coverage need verification. |
| Admin dashboard | Partial | Existing UI/API; all statistics and management flows require integration tests. |
| WebSocket / Redis | Partial | Same-origin routing and existing auth middleware/consumers; Redis multi-worker, reconnection, duplicate delivery and privacy tests remain. |
| English/Tamil/Hindi | Partial | Translation resources exist; every page/modal/form/backend message needs completeness and language quality audit. |
| Email/password reset | Not complete | SMTP credentials and end-to-end email verification/reset tests are not supplied. |
| Security/privacy | Partial | Some secret/CORS/role/WS protections added; security review, upload hardening, rate limiting, retention/consent and legal review remain. |
| Production deployment | Not complete | Hosting, HTTPS/WSS, Redis, SMTP, media/static storage, backup/restore, monitoring and rollback are not configured. |

## Tests and limitations

- **Passed:** Python syntax compilation for 28 backend source files.
- **Passed:** JavaScript/JSX parser validation for 43 frontend source files.
- **Not run:** Vite production build. The local dependency installation attempt timed out; a clean `npm install` is required on the target Windows machine.
- **Not run:** Django `manage.py check`, migrations, API tests, MongoDB tests, Redis/WebSocket integration tests, Gemini live tests, SMTP tests, browser E2E tests. Required runtime dependencies/services/credentials were not available for these tests.

## External configuration still required

The user must supply/configure their own MongoDB Atlas cluster and database credentials, Gemini API key, Redis endpoint, SMTP account, verified clinic provider/data source, and deployment accounts/domains. These services cannot truthfully be marked connected without credentials and live test results.

## Safety and deployment decision

**This ZIP is an improved development baseline, not a finished production healthcare application. Do not use it with real patient records or deploy it as a clinical service until all incomplete items above have been implemented, tested, and reviewed by qualified security/privacy and dental professionals.**


## Local Ollama chatbot update

- Replaced the Gemini generation path with a backend-only Ollama `/api/chat` integration.
- Added `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, and `OLLAMA_TIMEOUT_SECONDS` configuration.
- `/api/status/` now checks whether Ollama is reachable and the configured model is installed.
- Chat requests return a clear HTTP 503 error when Ollama is unavailable instead of a generic server error or fake response.
- Requires Ollama to be installed and running on the same host as Django (or a reachable host), and the selected model to be pulled. Live generation still needs testing on the user's laptop.
