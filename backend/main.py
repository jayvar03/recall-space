import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from api.routes import router  # noqa: E402  (import after load_dotenv)

app = FastAPI(title="Recall Space API", version="1.0.0")

# Frontend dev server origins (Vite default is 5173).
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

os.makedirs("downloads", exist_ok=True)
os.makedirs("vector_db", exist_ok=True)


@app.get("/")
async def root():
    return {"service": "Recall Space API", "status": "running", "docs": "/docs"}
