from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from ...api.deps import get_command_queue
import queue
from app.core.config import settings

router = APIRouter()

# --- 1. DATA VALIDATION SCHEMAS (Pydantic) ---

class IntValuePayload(BaseModel):
    value: int

class FloatValuePayload(BaseModel):
    value: float


# The various web endpoints for the fetch command in frontend
@router.post("/brightness", status_code=202)
async def set_brightness(value: int, q: queue.Queue = Depends(get_command_queue)):
    """Drops brightness command to Thread 2 Queue."""
    if not (0 <= value <= 255):
        raise HTTPException(status_code=400, detail="Brightness must be 0-255")
        
    q.put({"type": "set_brightness", "value": value})
    return {"status": "accepted", "message": "Brightness command queued"}


@router.post("/pump", status_code=202)
async def set_pump(payload: IntValuePayload, q: queue.Queue = Depends(get_command_queue)):
    """
    Drops pump state command (-1, 0, 1) to Thread 2 Queue.
    """
    if payload.value not in [-1, 0, 1]:
        raise HTTPException(status_code=400, detail="Pump value must be -1 (REV), 0 (OFF), or 1 (ON)")

    q.put({"type": "set_pump", "value": payload.value})
    return {"status": "accepted", "message": "Pump command queued"}


@router.post("/lid/{lid_num}", status_code=202)
async def set_lid(lid_num: int, payload: IntValuePayload, q: queue.Queue = Depends(get_command_queue)):
    """
    Dynamically handles Lids 1, 2, or 3 based on URL path.
    Converts path to 'set_lid1', 'set_lid2', or 'set_lid3' command type.
    """
    if lid_num not in [1, 2, 3]:
        raise HTTPException(status_code=400, detail="Lid number must be 1, 2, or 3")
        
    q.put({"type": f"set_lid{lid_num}", "value": payload.value})
    return {"status": "accepted", "message": f"Lid {lid_num} command queued"}


@router.post("/stepper", status_code=202)
async def set_stepper(payload: FloatValuePayload, q: queue.Queue = Depends(get_command_queue)):
    """
    Drops the collection box stepper horizontal distance parameter to Thread 2 Queue.
    """
    # Optional constraint: Adjust min/max bounds based on your actual physical rack mechanism limits
    if not (0.0 <= payload.value <= 15.0):
        raise HTTPException(status_code=400, detail="Position bounds must stay between 0 and 15 cm")

    q.put({"type": "set_stepper", "value": payload.value})
    return {"status": "accepted", "message": "Stepper position command queued"}

@router.get("/network/config")
async def get_network_config():
    """
    Exposes the infrastructure IP definitions from config.py 
    so the React frontend can look them up dynamically.
    """
    return {
        "base_mikrotik": settings.IP_BASE_MIKROTIK,
        "rover_mikrotik": settings.IP_ROVER_MIKROTIK,
        "orin": settings.IP_JETSON_ORIN
    }