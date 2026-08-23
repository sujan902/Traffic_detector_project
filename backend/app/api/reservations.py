from fastapi import APIRouter, HTTPException, Depends, status
from typing import Optional
from app.schemas.schemas import ReservationCreateRequest
from app.api.deps import get_db_store
from app.engines.reservation_engine import (
    generate_reservation_reference,
    validate_reservation_booking,
    calculate_release_capacity,
    recommend_best_reservation_slot
)
import uuid
from datetime import datetime

router = APIRouter(prefix="/api/reservations", tags=["Reservations Engine"])

@router.get("/availability")
def get_reservation_availability(service_id: str, date: str, store=Depends(get_db_store)):
    slots = store.get("reservation_slots", [])
    service_slots = [s for s in slots if s["service_id"] == service_id and s["date"] == date]

    # Integrated queue wait recommendation for reservation slots
    q_stat = store.get("queue_status", {}).get(service_id, {})
    current_wait = q_stat.get("people_waiting", 10) * 2.5

    rec = recommend_best_reservation_slot(service_slots, current_wait)

    return {
        "service_id": service_id,
        "date": date,
        "slots": service_slots,
        "recommendation": rec
    }

@router.post("")
def create_reservation(payload: ReservationCreateRequest, store=Depends(get_db_store)):
    slots = store.get("reservation_slots", [])
    slot = next((s for s in slots if s["id"] == payload.slot_id), None)
    
    if not slot:
        raise HTTPException(status_code=404, detail="Reservation slot not found.")

    is_valid, msg = validate_reservation_booking(
        current_reserved_count=slot["reserved_count"],
        requested_party_size=payload.party_size,
        slot_capacity=slot["capacity"]
    )
    if not is_valid:
        raise HTTPException(status_code=400, detail=msg)

    # Find service details
    services = store.get("services", [])
    service = next((s for s in services if s["id"] == payload.service_id), None)
    
    ref_code = generate_reservation_reference()
    new_res = {
        "id": str(uuid.uuid4()),
        "service_id": payload.service_id,
        "business_name": service.get("business_name", "Service Business") if service else "Service Business",
        "service_name": service.get("name", "Service") if service else "Service",
        "slot_id": payload.slot_id,
        "user_id": payload.user_id or "00000000-0000-0000-0000-000000000002",
        "reference_code": ref_code,
        "party_size": payload.party_size,
        "date": slot["date"],
        "time": slot["start_time"],
        "status": "CONFIRMED",
        "created_at": datetime.now().isoformat()
    }

    # Update slot capacity
    slot["reserved_count"] += payload.party_size
    store.get("reservations", []).append(new_res)

    return new_res

@router.get("")
def get_user_reservations(user_id: Optional[str] = "00000000-0000-0000-0000-000000000002", store=Depends(get_db_store)):
    reservations = store.get("reservations", [])
    if user_id:
        reservations = [r for r in reservations if r.get("user_id") == user_id]
    return reservations

@router.patch("/{reservation_id}/cancel")
def cancel_reservation(reservation_id: str, store=Depends(get_db_store)):
    reservations = store.get("reservations", [])
    res = next((r for r in reservations if r["id"] == reservation_id), None)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found.")

    if res["status"] in ["CANCELLED", "COMPLETED"]:
        raise HTTPException(status_code=400, detail=f"Reservation is already {res['status']}.")

    res["status"] = "CANCELLED"
    res["updated_at"] = datetime.now().isoformat()

    # Release slot capacity
    slots = store.get("reservation_slots", [])
    slot = next((s for s in slots if s["id"] == res["slot_id"]), None)
    if slot:
        slot["reserved_count"] = calculate_release_capacity(slot["reserved_count"], res["party_size"])

    return res
