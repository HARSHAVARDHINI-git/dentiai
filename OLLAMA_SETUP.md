# DentiAI – Local Ollama Setup (Windows)

DentiBot now uses Ollama running locally on your laptop. Gemini is not required.

## 1. Install and download a model

1. Install Ollama for Windows: https://ollama.com/download
2. Open Ollama so its local service is running.
3. Open PowerShell and run:

```powershell
ollama pull llama3.2:3b
ollama list
```

You can use another model if your laptop has enough RAM. If you choose another model, set the exact model name shown by `ollama list` in `backend/.env`.

## 2. Configure the Django backend

From the project root:

```powershell
cd backend
Copy-Item .env.example .env
```

Open `backend/.env` and ensure these values are present:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_TIMEOUT_SECONDS=120
```

Do not add an API key. Ollama runs locally.

## 3. Start the backend

In PowerShell terminal 1:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
py manage.py migrate
py manage.py check
daphne -b 127.0.0.1 -p 8000 denti_backend.asgi:application
```

## 4. Start the frontend

In PowerShell terminal 2, from the project root:

```powershell
npm install
npm run dev
```

Open the exact Vite URL printed in the terminal (normally http://127.0.0.1:5173).

## 5. Verify Ollama before chatting

Open:

`http://127.0.0.1:8000/api/status/`

A ready response should contain:

- `available: true`
- `model_installed: true`
- `configured: true`
- `provider: Ollama (llama3.2:3b)`

If `available` is false, open the Ollama desktop app or run `ollama serve` in a separate terminal.

If `model_installed` is false, run `ollama pull llama3.2:3b`.

## Troubleshooting

- **Connection refused:** Ollama is not running or `OLLAMA_BASE_URL` is incorrect.
- **Model not found:** run `ollama list`, then correct `OLLAMA_MODEL` or pull the model.
- **Slow response / timeout:** use a smaller quantized model or increase `OLLAMA_TIMEOUT_SECONDS`.
- **Chat HTTP 503:** the chatbot displays the backend's Ollama connection/model error; resolve it and retry.
- **Using Docker/another computer:** `127.0.0.1` inside a container points to that container, not your Windows host. Configure a host address reachable by Django and restrict network access appropriately.

## Important

This config assumes Ollama and Django run on the same laptop. Do not expose Ollama's port publicly. DentiBot is an educational assistant, not a diagnostic or prescribing system. The rest of the DentiAI application has not been certified as production-ready.
