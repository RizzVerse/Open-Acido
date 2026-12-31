import os
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1").rstrip("/")
MODEL_NAME = os.getenv("MODEL_NAME", "qwen2.5:3b")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

app = FastAPI(
    title="OPEN ACIDO API",
    description="Open-source AI assistant API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

class Message(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str = Field(min_length=1, max_length=12000)

class ChatRequest(BaseModel):
    messages: list[Message] = Field(min_length=1, max_length=40)

class ChatResponse(BaseModel):
    reply: str
    model: str

SYSTEM_PROMPT = (
    "You are OPEN ACIDO, a helpful, honest, and safe open-source AI assistant. "
    "Answer clearly. If you do not know something, say so. Do not claim to have "
    "performed actions that you have not performed."
)

@app.get("/api/health")
async def health():
    return {"status": "ok", "app": "OPEN ACIDO", "version": "0.1.0"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest):
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(message.model_dump() for message in payload.messages)

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_BASE_URL}/chat/completions",
                json={
                    "model": MODEL_NAME,
                    "messages": messages,
                    "temperature": 0.7,
                },
            )
            response.raise_for_status()
            data = response.json()
            reply = data["choices"][0]["message"]["content"]
            return ChatResponse(reply=reply, model=MODEL_NAME)
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail=(
                "Cannot connect to Ollama. Start Ollama, pull a model, "
                "and check OLLAMA_BASE_URL in backend/.env."
            ),
        )
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="The model took too long to respond.")
    except (httpx.HTTPStatusError, KeyError, IndexError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="The model server returned an unexpected response. Check its logs and model name.",
        )
