import os
from dotenv import load_dotenv
from groq import Groq
import json

load_dotenv()

api_key=os.getenv("GROQ_API_KEY")

client=Groq(api_key=api_key)

def analyze_ticket(ticket_message: str):

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": """
                You are an AI customer support ticket analyzer.

                Analyze the customer's message and return:

                1. category: Billing, Account, Technical,
                   Refund, or General Inquiry.

                2. priority: Low, Medium, High, or Critical.

                3. sentiment: Positive, Neutral, or Negative.

                4. summary: A short summary of the customer's issue.

                5. suggested_reply: A polite, professional,
                   and empathetic response.

                Rules:
                - Address the customer's actual problem.
                - Be concise and helpful.
                - Never claim an action has already been completed.
                - Do not invent company policies.
                - Do not promise unverified outcomes.

                Return only a valid JSON object.
                """
            },
            {
                "role": "user",
                "content": ticket_message
            }
        ],
        response_format={"type": "json_object"},
        temperature=0.2
    )

    analysis = json.loads(
        response.choices[0].message.content
    )

    return analysis

def stream_analyze_ticket(ticket_message:str):
  stream=client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[
      {
        "role":"system",
        "content":
          """
            You are an AI customer support ticket analyzer.

            Analyze the customer message and return:
            - category: Billing, Account, Technical, Refund,
              or General Inquiry.
            - priority: Low, Medium, High, or Critical.
            - sentiment: Positive, Neutral, or Negative.
            - summary: Short summary of the issue.
            - suggested_reply: Polite, professional and
              empathetic response.

            Do not claim actions have been completed.
            Do not invent company policies.

            Return only a valid JSON object.  
          """
      },{
        "role":"user",
        "content":ticket_message
      }
    ],
    response_format={"type":"json_object"},
    temperature=0.2,
    stream=True
  )

  for chunk in stream:
    content=chunk.choices[0].delta.content
    if content:
      yield content