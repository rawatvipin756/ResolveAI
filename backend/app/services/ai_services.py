import os
from dotenv import load_dotenv
from groq import Groq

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
            Analyze the customer's message and identify:
            1. Category
            2. Priority
            3. Sentiment
            4. A short summary

            Return the result as JSON.  
          """
      },{
        "role":"user",
        "content":ticket_message
      }
    ],
    response_format={"type":"json_object"},
    temperature=0.2
  )

  return response.choices[0].message.content