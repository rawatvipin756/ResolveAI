
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.ticket import router as ticket_router

app = FastAPI()

app.include_router(ticket_router)

# Wrap the entire application with CORS
app = CORSMiddleware(
    app=app,
    allow_origins=[
        "http://localhost:5173",
        "https://resolve-ai-teal.vercel.app",
        "https://resolve-54xn45xug-developers-13d8.vercel.app",
        "https://resolve-bu04pp62r-developers-13d8.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

