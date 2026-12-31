# OPEN ACIDO

**Think. Create. Execute.**  
An open-source AI assistant for web and Android.

> Early developer preview. This repository is a starter foundation, not a finished ChatGPT replacement.

## Stack
- Frontend: React + Vite
- Backend: Python + FastAPI
- Model runtime: Ollama (OpenAI-compatible local API)
- License: MIT

## Requirements
- Node.js 20+
- Python 3.10+
- Ollama (optional, for real model responses)

## Run the backend

```bash
cd backend
python -m venv .venv

# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Install a model with Ollama, for example:

```bash
ollama pull qwen2.5:3b
ollama serve
```

The backend calls Ollama at `http://localhost:11434/v1/chat/completions`.
Set `MODEL_NAME` in `backend/.env` to a model you have installed.

## Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## Configuration

Copy `backend/.env.example` to `backend/.env` and edit:

- `OLLAMA_BASE_URL`: Ollama OpenAI-compatible API base URL
- `MODEL_NAME`: installed Ollama model name
- `FRONTEND_ORIGIN`: frontend origin for local development

If Ollama is unavailable, the API returns a helpful setup message instead of pretending to be an AI model.

## API
- `GET /api/health`
- `POST /api/chat`

Example:

```json
{
  "messages": [
    {"role": "user", "content": "Hello, Open Acido!"}
  ]
}
```

## Roadmap
- [x] Initial web chat interface
- [x] FastAPI backend
- [x] Local open-weight model integration
- [ ] Streaming responses
- [ ] Persistent chat history and user-controlled memory
- [ ] Tool-using agent with explicit permission boundaries
- [ ] Android application
- [ ] Automated tests and CI

## Security notes
Do not expose the Ollama endpoint or this development server directly to the public internet.
Before public deployment, add authentication, rate limiting, input limits, logging controls, HTTPS, and secret management.
Never commit `.env` files or API keys.

## License
MIT. See [LICENSE](LICENSE).
