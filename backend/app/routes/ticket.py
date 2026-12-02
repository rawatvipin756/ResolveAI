from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.schemas.ticket import TicketCreate
from app.services.ai_services import stream_analyze_ticket
from app.database.db import tickets_collection
from fastapi.responses import StreamingResponse

router = APIRouter()

def convert_object_ids(data):
  if isinstance(data, ObjectId):
    return str(data)
  if isinstance(data, dict):
    return {
      key: convert_object_ids(value)
      for key, value in data.items()
    }
  if isinstance(data, list):
    return [convert_object_ids(item) for item in data]
  return data

def serialize_ticket(ticket):
  ticket["ticket_id"] = str(ticket.pop("_id"))
  return convert_object_ids(ticket)

@router.post("/tickets")
def create_ticket(ticket: TicketCreate):
  try:
    analysis=stream_analyze_ticket(ticket.message)
    ticket_data={
      "customer_name": ticket.customer_name,
      "message": ticket.message,
      "ai_analysis": analysis,
      "status": "Open"
    }
    result=tickets_collection.insert_one(ticket_data)
    response_data = {
      "ticket_id": str(result.inserted_id),
      **ticket_data
    }
    return convert_object_ids(response_data)
  except Exception as e:
    raise HTTPException(
      status_code=500,
      detail=str(e)
    )


@router.post("/tickets/stream")
def stream_ticket(ticket: TicketCreate):
  return StreamingResponse(
    stream_analyze_ticket(ticket.message),
    media_type="text/plain"
  )

@router.get("/tickets")
def get_tickets():
  try:
      tickets=list(
        tickets_collection.find().sort("_id",-1)
      )
      return [serialize_ticket(ticket) for ticket in tickets]
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))

@router.get("/tickets/{ticket_id}")
def get_ticket(ticket_id:str):
  try:
    if not ObjectId.is_valid(ticket_id):
      raise HTTPException(status_code=400, detail="Invalid ticket ID")
    ticket=tickets_collection.find_one({
        "_id":ObjectId(ticket_id)
    })  
    if not ticket:
      raise HTTPException(status_code=404, detail="Ticket not found")
    return serialize_ticket(ticket)
  except HTTPException:
    raise
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))

@router.patch("/tickets/{ticket_id}") 
def update_tickets(ticket_id:str,status:str):
  try:
    if not ObjectId.is_valid(ticket_id):
      raise HTTPException(status_code=400, detail="Invalid ticket ID")
    allowed_statuses=["Open","In Progress","Resolved"]
    if status not in allowed_statuses:
      raise HTTPException(status_code=400, detail="Invalid status")
    result=tickets_collection.update_one(
      {"_id": ObjectId(ticket_id)},
      {"$set": {"status": status}}
    )
    if result.matched_count == 0:
      raise HTTPException(status_code=404, detail="Ticket not found")
    return {
      "message": "Ticket status updated successfully",
      "ticket_id": ticket_id,
      "status": status
    }
  except HTTPException:
    raise
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))
    
@router.delete("/tickets/{ticket_id}")
def delete_tickets(ticket_id:str):
  try:
    if not ObjectId.is_valid(ticket_id):
      raise HTTPException(status_code=400, detail="Invalid ticket ID")
    result = tickets_collection.delete_one({
      "_id": ObjectId(ticket_id)
    })
    if result.deleted_count == 0:
      raise HTTPException(status_code=404, detail="Ticket not found")
    return {"message": "Ticket deleted successfully"}
  except HTTPException:
    raise
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))