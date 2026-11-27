from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json
import asyncio
from typing import List

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception:
                pass

manager = ConnectionManager()

@router.websocket("/driver/{driver_id}")
async def websocket_driver_telemetry(websocket: WebSocket, driver_id: str):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            # Echo or process incoming GPS / speed / voice event
            event_type = payload.get("type", "TELEMETRY_UPDATE")
            speed = payload.get("speed", 0.0)
            
            # Check safety threshold
            lockout = speed > 20.0
            response = {
                "type": event_type,
                "driver_id": driver_id,
                "speed": speed,
                "safety_lockout": lockout,
                "timestamp": asyncio.get_event_loop().time()
            }
            await websocket.send_text(json.dumps(response))
    except WebSocketDisconnect:
        manager.disconnect(websocket)
