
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
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

