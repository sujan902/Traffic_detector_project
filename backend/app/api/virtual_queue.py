from fastapi import APIRouter, HTTPException, Depends, status
from typing import Optional
from app.schemas.schemas import VirtualQueueJoinRequest
from app.api.deps import get_db_store
from app.engines.queue_engine import calculate_adjusted_wait
import uuid
from datetime import datetime

router = APIRouter(prefix="/api/virtual-queue", tags=["Virtual Queue Engine"])

@router.post("/join")
def join_virtual_queue(payload: VirtualQueueJoinRequest, store=Depends(get_db_store)):
    services = store.get("services", [])
    service = next((s for s in services if s["id"] == payload.service_id), None)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found.")

    if not service.get("virtual_queue_enabled", True):
        raise HTTPException(status_code=400, detail="Virtual Queue is disabled for this service.")

    q_stat = store.get("queue_status", {}).get(payload.service_id, {})
    people_ahead = q_stat.get("people_waiting", 10)
    
    min_wait, max_wait, avg_wait = calculate_adjusted_wait(
        people_ahead=people_ahead,
        avg_service_time=q_stat.get("average_service_time", 3.0),
        active_resources=q_stat.get("active_resources", 1)
    )

    # Generate next token
    token_number = f"QL-#{people_ahead + 101}"

    new_entry = {
        "id": str(uuid.uuid4()),
        "service_id": payload.service_id,
        "business_name": service.get("business_name", "Business"),
        "service_name": service.get("name", "Service"),
        "user_id": payload.user_id or "00000000-0000-0000-0000-000000000002",
        "token_number": token_number,
        "people_ahead": people_ahead,
        "estimated_wait_min": min_wait,
        "estimated_wait_max": max_wait,
        "status": "WAITING",
        "joined_at": datetime.now().isoformat()
    }

    # Increment queue count
    q_stat["people_waiting"] = people_ahead + 1
    store.get("virtual_queue_entries", []).append(new_entry)

    return new_entry

@router.get("")
def get_user_virtual_queues(user_id: Optional[str] = "00000000-0000-0000-0000-000000000002", store=Depends(get_db_store)):
    entries = store.get("virtual_queue_entries", [])
    if user_id:
        entries = [e for e in entries if e.get("user_id") == user_id]
    
    # Recalculate real-time people ahead
    for e in entries:
        if e.get("status") == "WAITING":
            q_stat = store.get("queue_status", {}).get(e["service_id"], {})
            e["people_ahead"] = q_stat.get("people_waiting", e.get("people_ahead", 5))
            min_w, max_w, _ = calculate_adjusted_wait(
                people_ahead=e["people_ahead"],
                avg_service_time=q_stat.get("average_service_time", 3.0),
                active_resources=q_stat.get("active_resources", 1)
            )
            e["estimated_wait_min"] = min_w
            e["estimated_wait_max"] = max_w

    return entries

@router.delete("/{entry_id}")
def leave_virtual_queue(entry_id: str, store=Depends(get_db_store)):
    entries = store.get("virtual_queue_entries", [])
    entry = next((e for e in entries if e["id"] == entry_id), None)
    if not entry:
        raise HTTPException(status_code=404, detail="Virtual Queue entry not found.")

    entry["status"] = "CANCELLED"
    entry["updated_at"] = datetime.now().isoformat()

    # Decrement live queue count
    q_stat = store.get("queue_status", {}).get(entry["service_id"], {})
    if q_stat:
        q_stat["people_waiting"] = max(0, q_stat.get("people_waiting", 1) - 1)

    return {"message": "Successfully left virtual queue.", "entry": entry}
