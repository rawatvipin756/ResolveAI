
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.ticket import router as ticket_router

app = FastAPI(title="ResolveAI API")

# CORS must be registered before requests are handled.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://resolve-ai-teal.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ticket_router)


@app.get("/")
def home():
    return {"message": "ResolveAI API is running"}

