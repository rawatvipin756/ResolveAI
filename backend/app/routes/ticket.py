from fastapi import APIRouter
from app.schemas.ticket import TicketCreate
from app.services.ai_service import analyze_ticket

router = APIRouter()

@router.post("/tickets")
def create_ticket(ticket: TicketCreate):
  try:
    analysis=analyze_ticket(ticket.message)
    return {
      "customer_name": ticket.customer_name,
      "message": ticket.message,
      "status": "Ticket received successfully"
    }
  except Exception as e:
    raise HTTPException(
      status_code=500,
      detail=str(e)
    )