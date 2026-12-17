# services/embedding.py
import os
from dotenv import load_dotenv
from pinecone import Pinecone

load_dotenv()

# Initialize Pinecone (supports either index name or full Pinecone index host URL)
index = None
try:
    pinecone_api_key = (os.getenv("PINECONE_API_KEY") or "").strip()
    pinecone_index_val = (os.getenv("PINECONE_INDEX") or "").strip()
    if pinecone_api_key and pinecone_index_val:
        pc = Pinecone(api_key=pinecone_api_key)
        if pinecone_index_val.startswith("http"):
            index = pc.Index(host=pinecone_index_val)
        else:
            index = pc.Index(pinecone_index_val)
        print("✅ Successfully connected to Pinecone.")
    else:
        print("Warning: PINECONE_API_KEY or PINECONE_INDEX not configured.")
except Exception as e:
    print(f"Error connecting to Pinecone: {e}")
    index = None
