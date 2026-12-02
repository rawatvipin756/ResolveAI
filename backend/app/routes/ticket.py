import json
from fastapi.responses import StreamingResponse
from app.services.ai_services import analyze_ticket, stream_analyze_ticket
from fastapi import APIRouter, HTTPException
from fastapi.encoders import jsonable_encoder
from bson import ObjectId
from datetime import datetime, timezone

from app.schemas.ticket import TicketCreate
from app.services.ai_services import analyze_ticket
from app.database.db import tickets_collection

router = APIRouter()


# Convert nested MongoDB ObjectIds into strings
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


# Serialize ticket for API response
def serialize_ticket(ticket):
    if not ticket:
        return None

    ticket["ticket_id"] = str(ticket.pop("_id"))

    return jsonable_encoder(
        convert_object_ids(ticket)
    )


# 1. Create Ticket
@router.post("/tickets")
def create_ticket(ticket: TicketCreate):
    try:
        analysis = analyze_ticket(ticket.message)

        if not isinstance(analysis, dict):
            raise TypeError("AI analysis must return a dictionary")

        ticket_data = {
            "customer_name": ticket.customer_name,
            "message": ticket.message,
            "ai_analysis": analysis,
            "status": "Open",
            "created_at": datetime.now(timezone.utc)
        }

        result = tickets_collection.insert_one(ticket_data)

        response_data = {
            "ticket_id": str(result.inserted_id),
            "customer_name": ticket.customer_name,
            "message": ticket.message,
            "ai_analysis": analysis,
            "status": "Open",
            "created_at": ticket_data["created_at"]
        }

        return jsonable_encoder(
            response_data,
            custom_encoder={ObjectId: str}
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# 6. Create Ticket with AI Streaming
@router.post("/tickets/stream")
def create_ticket_stream(ticket: TicketCreate):

    def generate():
        chunks = []

        try:
            # Receive AI response progressively
            for chunk in stream_analyze_ticket(ticket.message):
                chunks.append(chunk)

                yield f"data: {json.dumps({
                    'type': 'token',
                    'content': chunk
                })}\n\n"

            # Combine all streamed chunks
            complete_response = "".join(chunks)

            # Convert generated JSON into Python dictionary
            analysis = json.loads(complete_response)

            if not isinstance(analysis, dict):
                raise ValueError("Invalid AI analysis format")

            # Prepare ticket document
            ticket_data = {
                "customer_name": ticket.customer_name,
                "message": ticket.message,
                "ai_analysis": analysis,
                "status": "Open",
                "created_at": datetime.now(timezone.utc)
            }

            # Save completed ticket in MongoDB
            result = tickets_collection.insert_one(ticket_data)

            # Send completed ticket information to frontend
            response_data = {
                "ticket_id": str(result.inserted_id),
                "customer_name": ticket.customer_name,
                "message": ticket.message,
                "ai_analysis": analysis,
                "status": "Open",
                "created_at": ticket_data["created_at"].isoformat()
            }

            yield f"data: {json.dumps({
                'type': 'complete',
                'ticket': response_data
            })}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({
                'type': 'error',
                'message': str(e)
            })}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


# 2. Get All Tickets
@router.get("/tickets")
def get_tickets():
    try:
        tickets = tickets_collection.find().sort("created_at", -1)

        return [
            serialize_ticket(ticket)
            for ticket in tickets
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# 3. Get Single Ticket
@router.get("/tickets/{ticket_id}")
def get_ticket(ticket_id: str):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid ticket ID"
            )

        ticket = tickets_collection.find_one({
            "_id": ObjectId(ticket_id)
        })

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        return serialize_ticket(ticket)

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# 4. Update Ticket Status
@router.patch("/tickets/{ticket_id}")
def update_ticket(ticket_id: str, data: dict):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid ticket ID"
            )

        status = data.get("status")

        allowed_statuses = [
            "Open",
            "In Progress",
            "Resolved"
        ]

        if not isinstance(status, str):
            raise HTTPException(
                status_code=400,
                detail="Status must be a string"
            )

        status = status.strip().title()

        if status not in allowed_statuses:
            raise HTTPException(
                status_code=400,
                detail="Invalid status"
            )

        result = tickets_collection.update_one(
            {"_id": ObjectId(ticket_id)},
            {"$set": {"status": status}}
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        return {
            "message": "Ticket status updated successfully",
            "status": status
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# 5. Delete Ticket
@router.delete("/tickets/{ticket_id}")
def delete_ticket(ticket_id: str):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid ticket ID"
            )

        result = tickets_collection.delete_one({
            "_id": ObjectId(ticket_id)
        })

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        return {
            "message": "Ticket deleted successfully"
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
