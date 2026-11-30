import os
from dotenv import load_dotenv
from groq import Groq
import json

load_dotenv()

api_key=os.getenv("GROQ_API_KEY")

client=Groq(api_key=api_key)

def analyze_ticket(ticket_message:str):
  response=client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[
      {
        "role":"system",
        "content":
          """
            You are an AI customer support ticket analyzer.
            Analyze the customer's message and return:

            1. category: Choose one of Billing, Account, Technical,
              Refund, or General Inquiry.

            2. priority: Choose one of Low, Medium, High, or Critical.

            3. sentiment: Choose one of Positive, Neutral, or Negative.

            4. summary: Write a short summary of the customer's issue.

            5. suggested_reply: Write a polite, professional and
              empathetic response to the customer.

            Rules for suggested_reply:
            - Address the customer's actual problem.
            - Be concise and helpful.
            - Never claim that a refund or other action has
              already been completed.
            - Do not invent company policies.
            - Do not promise outcomes that are not verified.

            Return only a valid JSON object.  
          """
      },{
        "role":"user",
        "content":ticket_message
      }
    ],
    response_format={"type":"json_object"},
    temperature=0.2
  )

  return json.loads(response.choices[0].message.content)