import os
from datetime import datetime
from pymongo import MongoClient, UpdateOne
from pymongo.errors import PyMongoError
from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)

class EventRepository:
    def __init__(self):
        try:
            self.client = MongoClient(settings.MONGODB_URI)
            self.db = self.client[settings.MONGODB_DB_NAME]
            self.events_collection = self.db.events
            self._init_indexes()
        except PyMongoError as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise

    def _init_indexes(self):
        """Initialize database indexes for deduplication and performance."""
        try:
            # Ensure unique fingerprint index for deduplication
            self.events_collection.create_index("fingerprint", unique=True)
            # Index for querying by source and date
            self.events_collection.create_index([("source_id", 1), ("start_date", 1)])
            logger.info("MongoDB indexes initialized successfully.")
        except PyMongoError as e:
            logger.error(f"Failed to initialize MongoDB indexes: {e}")

    def save_event(self, event_data: dict) -> str:
        """
        Save or update an event using its fingerprint for deduplication.
        Returns the string representation of the inserted/updated document ID.
        """
        try:
            fingerprint = event_data.get("fingerprint")
            if not fingerprint:
                raise ValueError("Event data must include a 'fingerprint' for deduplication.")

            event_data["updated_at"] = datetime.utcnow()

            # Use upsert to avoid duplicates based on the fingerprint
            result = self.events_collection.update_one(
                {"fingerprint": fingerprint},
                {
                    "$set": event_data,
                    "$setOnInsert": {"created_at": datetime.utcnow()}
                },
                upsert=True
            )

            if result.upserted_id:
                logger.info(f"Inserted new event with ID: {result.upserted_id}")
                return str(result.upserted_id)
            else:
                # Find the existing document ID if it was an update
                doc = self.events_collection.find_one({"fingerprint": fingerprint}, {"_id": 1})
                logger.info(f"Updated existing event with ID: {doc['_id']}")
                return str(doc["_id"])

        except PyMongoError as e:
            logger.error(f"Error saving event to repository: {e}")
            raise
        except Exception as e:
            logger.error(f"Unexpected error in save_event: {e}")
            raise

    def save_many_events(self, events: list) -> int:
        """
        Bulk save or update a list of events using bulk_write with upserts.
        Returns the number of modified/inserted operations.
        """
        if not events:
            return 0

        operations = []
        now = datetime.utcnow()

        for event_data in events:
            fingerprint = event_data.get("fingerprint")
            if not fingerprint:
                logger.warning("Skipping event without fingerprint in bulk write.")
                continue

            event_data["updated_at"] = now
            operations.append(
                UpdateOne(
                    {"fingerprint": fingerprint},
                    {
                        "$set": event_data,
                        "$setOnInsert": {"created_at": now}
                    },
                    upsert=True
                )
            )

        if not operations:
            return 0

        try:
            result = self.events_collection.bulk_write(operations, ordered=False)
            total_affected = result.upserted_count + result.modified_count
            logger.info(f"Bulk write completed. Upserted: {result.upserted_count}, Modified: {result.modified_count}")
            return total_affected
        except PyMongoError as e:
            logger.error(f"Error during bulk write of events: {e}")
            raise

    def find_by_fingerprint(self, fingerprint: str) -> dict:
        """Find an event by its unique fingerprint."""
        try:
            return self.events_collection.find_one({"fingerprint": fingerprint})
        except PyMongoError as e:
            logger.error(f"Error finding event by fingerprint {fingerprint}: {e}")
            raise
