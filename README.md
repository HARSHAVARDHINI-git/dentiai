# DentiAI – Smart Oral Health Education & Patient Care Platform

This is an updated development baseline built from the supplied `DENTAL_PROJECT.zip`. It retains the existing React/Vite frontend and Django REST/Channels backend. Read `IMPLEMENTATION_STATUS.md` before using it with real users. This package is **not certified or production-ready**.

## Technology present
- Frontend: React 18, Vite, React Router, Context API, i18next
- Backend: Python, Django, Django REST Framework, Django Channels/Daphne
- Current main persistence: Django ORM (SQLite for local development; MySQL settings are present)
- Additional persistence integration: MongoDB/PyMongo in selected workflows; MongoDB is **not yet the sole source of truth**
- AI: server-side local Ollama service; no Gemini API key is required
- Real-time: WebSocket notification and appointment consumers; production needs Redis
- Languages: English, Tamil and Hindi translation resources

## Windows quick start

### Prerequisites
- Node.js 20+ and npm
- Python 3.10+
- VS Code (recommended)
- MongoDB/Redis credentials only for features that require those services

### 1. Frontend terminal (project root)
```powershell
npm install
Copy-Item .env.example .env
npm run dev
```
Open `http://localhost:5173`.

### 2. Backend terminal
```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
Edit `backend/.env`. Set a unique `DJANGO_SECRET_KEY`; configure the local Ollama URL and model in this backend file. No Ollama model is used. For local development, `DB_ENGINE=sqlite` is the configured default. Then run:
```powershell
py manage.py migrate
py manage.py check
daphne -b 127.0.0.1 -p 8000 denti_backend.asgi:application
```
The Vite server proxies `/api` and `/ws` to the Django ASGI server. Keep both terminals open.

### 3. Ollama local AI setup (required for DentiBot)

Install Ollama for Windows from https://ollama.com/download and open the Ollama app.
In a separate PowerShell terminal, download a model (example):
```powershell
ollama pull llama3.2:3b
ollama list
```
Keep Ollama running. Its local API should respond at `http://127.0.0.1:11434`.
Test it:
```powershell
ollama run llama3.2:3b
```
In `backend/.env`, configure:
```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_TIMEOUT_SECONDS=120
```
The Django backend calls Ollama; the React browser does not call it directly. If the backend runs in a Docker container or another computer, `127.0.0.1` must be changed to an Ollama address reachable from that backend.

### 4. Optional service configuration
- MongoDB: configure `MONGODB_URI` and `MONGODB_DB_NAME` in `backend/.env` for endpoints that currently use MongoDB.
- Ollama: install Ollama, pull a model (for example `ollama pull llama3.2:3b`), keep Ollama running, and set `OLLAMA_BASE_URL` / `OLLAMA_MODEL` in `backend/.env`.
- Redis: configure `REDIS_URL` for production/multi-worker Channels. Local DEBUG mode can use the in-memory Channels layer.
- SMTP: configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, and TLS settings for real email delivery.

## Checks
```powershell
# project root
npm run build

# second terminal
cd backend
py manage.py check
py manage.py test
```

## Important implementation notes
- Authenticated bookmark, daily routine, appointment preparation note, and notification state now hydrates from existing authenticated backend endpoints and syncs updates back to the backend. These endpoints currently use Django ORM persistence, not MongoDB-first persistence.
- Appointment booking UI now requires a signed-in patient, sends the token, and does not show a fake success message when the network/API fails. The booking API also rejects non-patient accounts.
- Clinic finder no longer falls back to fabricated clinic cards. It only shows clinics/doctors returned by the backend. A real clinic directory still needs verified provider data and location validation.
- The frontend no longer pre-fills demo credentials. Dashboard values without real account data default to neutral/zero values rather than invented progress.
- Some educational lesson, quiz, challenge and glossary content is bundled starter content. It is not automatically user-specific or proof of clinical validation.

## Security warning
The original uploaded archive included a populated `backend/.env`. It was deliberately excluded from this package. Rotate the Django secret, Gemini API key, and MongoDB credentials that were present in that archive if they were real. Rotate MongoDB credentials too if the URI contained a password. Do not upload actual patient information to development.

## Production warning
Do not deploy this build for real patient care yet. MongoDB is not the single source of truth; role/object permission coverage, booking concurrency, Redis multi-worker tests, email/password reset, clinic-provider verification, complete translation audit, clinical safety/privacy review, backups, monitoring, and deployment hardening remain. See `IMPLEMENTATION_STATUS.md` and `DEVELOPMENT_AUDIT.md`.

## DentiBot troubleshooting

- Start Ollama before sending a chatbot message.
- Confirm `ollama list` shows the configured model.
- Visit `http://127.0.0.1:8000/api/status/`; `configured: true` means Ollama is reachable and the model is installed.
- If the status says model not installed, run `ollama pull llama3.2:3b` or change `OLLAMA_MODEL` to a model shown by `ollama list`.
- If the chatbot returns HTTP 503, read its `error` message; it explains whether Ollama is stopped, timed out, or missing the model.
- Start Django with Daphne on port 8000 and Vite on port 5173. Open `http://127.0.0.1:5173` (not an unrelated port 3000 server).


For step-by-step local AI setup, see [`OLLAMA_SETUP.md`](OLLAMA_SETUP.md).
