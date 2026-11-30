from pydantic import BaseModel

class TicketCreate(BaseModel):
  customer_name: str
  message: str