import json
from collections import defaultdict
from collections.abc import AsyncIterator

from redis.asyncio import Redis

from app.core.config import get_settings


class EventBus:
    def __init__(self) -> None:
        self.redis = Redis.from_url(get_settings().redis_url, decode_responses=True)
        self.channel = "queue-events"

    async def publish(self, event: str, payload: dict) -> None:
        await self.redis.publish(self.channel, json.dumps({"event": event, "payload": payload}))

    async def subscribe(self) -> AsyncIterator[dict]:
        pubsub = self.redis.pubsub()
        await pubsub.subscribe(self.channel)
        try:
            async for message in pubsub.listen():
                if message["type"] == "message":
                    yield json.loads(message["data"])
        finally:
            await pubsub.unsubscribe(self.channel)


event_bus = EventBus()
