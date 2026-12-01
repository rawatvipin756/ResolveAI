import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

mongo_uri=os.getenv("MONGO_URI")

client=MongoClient(mongo_uri)

db = client["resolveai"]

tickets_collection = db["tickets"]

client.admin.command("ping")
print("MongoDB connected successfully!")