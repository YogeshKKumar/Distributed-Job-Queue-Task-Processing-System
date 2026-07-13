from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.events.bus import event_bus

router = APIRouter()


@router.websocket("/ws/events")
async def events_socket(websocket: WebSocket):
    await websocket.accept()
    try:
        async for event in event_bus.subscribe():
            await websocket.send_json(event)
    except WebSocketDisconnect:
        return
