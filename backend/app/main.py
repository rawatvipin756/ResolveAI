from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.ticket import router as ticket_router

app = FastAPI()

app.add_middleware(
  CORSMiddleware,
  allow_origins=["http://localhost:5173"],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

app.include_router(ticket_router)

@app.get("/")
def home():
  return {"message": "Welcome to ResolveAI API"}