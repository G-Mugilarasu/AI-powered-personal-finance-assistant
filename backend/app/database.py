import sys
import os
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

MONGO_URL = os.getenv("MONGO_URL")

class MockCursor:
    def __init__(self, data):
        self.data = data
    async def to_list(self, length=None):
        if length:
            return self.data[:length]
        return self.data

class MockCollection:
    def __init__(self):
        self.storage = {}
    async def insert_one(self, document):
        if "_id" not in document:
            document["_id"] = ObjectId()
        self.storage[document["_id"]] = document
        class InsertResult:
            def __init__(self, id): self.inserted_id = id
        return InsertResult(document["_id"])
    def find(self, query=None):
        data = list(self.storage.values())
        if query:
            # Very basic filter
            filtered = []
            for doc in data:
                match = True
                for k, v in query.items():
                    if doc.get(k) != v: match = False
                if match: filtered.append(doc)
            return MockCursor(filtered)
        return MockCursor(data)
    async def find_one(self, query):
        data = list(self.storage.values())
        for doc in data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v: match = False
            if match: return doc
        return None
    async def update_one(self, query, update):
        doc = await self.find_one(query)
        if doc and "$set" in update:
            doc.update(update["$set"])
            class UpdateResult:
                def __init__(self): self.modified_count = 1
            return UpdateResult()
        class UpdateResult:
            def __init__(self): self.modified_count = 0
        return UpdateResult()
    async def delete_one(self, query):
        doc = await self.find_one(query)
        if doc:
            del self.storage[doc["_id"]]
            class DeleteResult:
                def __init__(self): self.deleted_count = 1
            return DeleteResult()
        class DeleteResult:
            def __init__(self): self.deleted_count = 0
        return DeleteResult()

class MockDatabase:
    def __init__(self):
        self.collections = {}
    def __getitem__(self, name):
        if name not in self.collections:
            self.collections[name] = MockCollection()
        return self.collections[name]
    def __getattr__(self, name):
        return self[name]

if not MONGO_URL or MONGO_URL == "mongodb://localhost:27017/AI_Finance":
    print("Warning: MONGO_URL not provided or default used. Falling back to MockDatabase (in-memory).")
    db = MockDatabase()
else:
    try:
        # Use a short timeout to fail fast if mongo is not reachable
        client = AsyncIOMotorClient(MONGO_URL, serverSelectionTimeoutMS=2000)
        db = client["AI_Finance"]
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}. Falling back to MockDatabase.")
        db = MockDatabase()

def get_db():
    return db