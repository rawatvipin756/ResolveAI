from fastapi import APIRouter, HTTPException
from app.schemas.ticket import TicketCreate
from app.services.ai_services import analyze_ticket
from app.database.db import tickets_collection

router = APIRouter()

@router.post("/tickets")
def create_ticket(ticket: TicketCreate):
  try:
    analysis=analyze_ticket(ticket.message)
    return {
      "customer_name": ticket.customer_name,
      "message": ticket.message,
      "ai_analysis": analysis,
      "status": "Ticket received successfully"
    }
  except Exception as e:
    raise HTTPException(
      status_code=500,
      detail=str(e)
    )

  def tickent_data():
    try:
      return {
        "customer_name": ticket.customer_name,
        "message": ticket.message,
        "ai_analysis": analysis,
        "status": "Ticket received successfully"
      }
    except Exception as e:
      raise HTTPException(
        status_code=500,
        detail=str(e)
      )