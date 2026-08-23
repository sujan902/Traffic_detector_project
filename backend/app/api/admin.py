from fastapi import APIRouter, HTTPException, Depends, status
from typing import Optional, List
from app.schemas.schemas import (
    UpdateQueueStatusRequest,
    ResourceCreateRequest,
    ResourceUpdateRequest,
    BestTimeConfigRequest,
    SimulationRequest
)
from app.api.deps import get_db_store
from app.engines.queue_engine import calculate_adjusted_wait, calculate_queue_health
from app.engines.simulation_engine import simulate_queue
import uuid
from datetime import datetime

router = APIRouter(prefix="/api/admin", tags=["Business Admin Portal"])

@router.get("/overview")
def get_business_overview(business_id: Optional[str] = "11111111-1111-1111-1111-111111111111", store=Depends(get_db_store)):
    services = [s for s in store.get("services", []) if s["business_id"] == business_id]
    service_ids = [s["id"] for s in services]

    total_waiting = 0
    total_served = 0
    active_resources_count = 0
    avg_waits = []

    for sid in service_ids:
        q_stat = store.get("queue_status", {}).get(sid, {})
        waiting = q_stat.get("people_waiting", 0)
        served = q_stat.get("people_served", 0)
        res_cnt = q_stat.get("active_resources", 1)
        avg_t = q_stat.get("average_service_time", 3.0)

        total_waiting += waiting
        total_served += served
        active_resources_count += res_cnt
        
        min_w, _, _ = calculate_adjusted_wait(waiting, avg_t, res_cnt)
        avg_waits.append(min_w)

    avg_wait_min = round(sum(avg_waits) / len(avg_waits), 1) if avg_waits else 15.0
    overall_health = calculate_queue_health(avg_wait_min)

    reservations_today = len([r for r in store.get("reservations", []) if r.get("service_id") in service_ids])
    virtual_queue_active = len([vq for vq in store.get("virtual_queue_entries", []) if vq.get("service_id") in service_ids and vq.get("status") == "WAITING"])

    return {
        "business_id": business_id,
        "people_waiting": total_waiting,
        "people_served_today": total_served,
        "average_wait_minutes": avg_wait_min,
        "reservations_today": reservations_today,
        "virtual_queue_active": virtual_queue_active,
        "active_resources": active_resources_count,
        "queue_health": overall_health,
        "peak_period": "12:00 PM – 2:00 PM"
    }

@router.patch("/queue/{service_id}")
def update_live_queue(service_id: str, payload: UpdateQueueStatusRequest, store=Depends(get_db_store)):
    q_stat = store.get("queue_status", {}).get(service_id)
    if not q_stat:
        q_stat = {
            "service_id": service_id,
            "current_token": "#100",
            "people_waiting": 10,
            "people_served": 50,
            "average_service_time": 3.0,
            "active_resources": 2
        }
        store["queue_status"][service_id] = q_stat

    if payload.people_waiting is not None:
        q_stat["people_waiting"] = payload.people_waiting
    if payload.current_token is not None:
        q_stat["current_token"] = payload.current_token
    if payload.people_served is not None:
        q_stat["people_served"] = payload.people_served
    if payload.average_service_time is not None:
        q_stat["average_service_time"] = payload.average_service_time
    if payload.active_resources is not None:
        q_stat["active_resources"] = payload.active_resources

    q_stat["updated_at"] = datetime.now().isoformat()
    return q_stat

@router.get("/resources")
def list_resources(business_id: Optional[str] = "11111111-1111-1111-1111-111111111111", store=Depends(get_db_store)):
    resources = store.get("resources", [])
    if business_id:
        resources = [r for r in resources if r.get("business_id") == business_id]
    return resources

@router.post("/resources")
def create_resource(payload: ResourceCreateRequest, store=Depends(get_db_store)):
    new_res = {
        "id": str(uuid.uuid4()),
        "business_id": payload.business_id,
        "service_id": payload.service_id,
        "name": payload.name,
        "type": payload.type,
        "status": payload.status,
        "average_service_time": payload.average_service_time,
        "created_at": datetime.now().isoformat()
    }
    store.get("resources", []).append(new_res)
    return new_res

@router.patch("/resources/{resource_id}")
def update_resource(resource_id: str, payload: ResourceUpdateRequest, store=Depends(get_db_store)):
    resources = store.get("resources", [])
    res = next((r for r in resources if r["id"] == resource_id), None)
    if not res:
        raise HTTPException(status_code=404, detail="Resource not found.")

    if payload.name:
        res["name"] = payload.name
    if payload.status:
        res["status"] = payload.status
    if payload.average_service_time:
        res["average_service_time"] = payload.average_service_time
    
    res["updated_at"] = datetime.now().isoformat()
    return res

@router.get("/reservations")
def admin_list_reservations(business_id: Optional[str] = "11111111-1111-1111-1111-111111111111", store=Depends(get_db_store)):
    return store.get("reservations", [])

@router.patch("/reservations/{reservation_id}/status")
def update_reservation_status(reservation_id: str, status: str, store=Depends(get_db_store)):
    reservations = store.get("reservations", [])
    res = next((r for r in reservations if r["id"] == reservation_id), None)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found.")

    res["status"] = status.upper()
    res["updated_at"] = datetime.now().isoformat()
    return res

@router.get("/virtual-queue")
def admin_list_virtual_queue(business_id: Optional[str] = "11111111-1111-1111-1111-111111111111", store=Depends(get_db_store)):
    return store.get("virtual_queue_entries", [])

@router.post("/virtual-queue/call-next")
def call_next_virtual_queue_customer(service_id: str, store=Depends(get_db_store)):
    entries = store.get("virtual_queue_entries", [])
    waiting_entries = [e for e in entries if e.get("service_id") == service_id and e.get("status") == "WAITING"]

    if not waiting_entries:
        raise HTTPException(status_code=400, detail="No waiting customers in virtual queue.")

    next_entry = waiting_entries[0]
    next_entry["status"] = "CALLED"
    next_entry["called_at"] = datetime.now().isoformat()

    # Update live queue token
    q_stat = store.get("queue_status", {}).get(service_id, {})
    if q_stat:
        q_stat["current_token"] = next_entry["token_number"]
        q_stat["people_waiting"] = max(0, q_stat.get("people_waiting", 1) - 1)
        q_stat["people_served"] = q_stat.get("people_served", 0) + 1

    return {"message": f"Called customer token {next_entry['token_number']}", "entry": next_entry}

@router.post("/best-times")
def configure_business_best_time(payload: BestTimeConfigRequest, store=Depends(get_db_store)):
    new_bt = {
        "id": str(uuid.uuid4()),
        "business_id": payload.business_id,
        "service_id": payload.service_id,
        "day_of_week": payload.day_of_week,
        "start_time": payload.start_time,
        "end_time": payload.end_time,
        "notes": payload.notes or "Business defined optimal staffing time.",
        "created_at": datetime.now().isoformat()
    }
    store.get("business_best_times", []).append(new_bt)
    return new_bt

@router.post("/simulator/apply")
def apply_simulation_to_live_queue(service_id: str, payload: SimulationRequest, store=Depends(get_db_store)):
    """
    Applies simulated parameters directly to live database state (Section 49).
    """
    q_stat = store.get("queue_status", {}).get(service_id)
    if not q_stat:
        q_stat = {
            "service_id": service_id,
            "current_token": "#100",
            "people_waiting": payload.simulated_people_waiting,
            "people_served": 50,
            "average_service_time": payload.simulated_avg_service_time,
            "active_resources": payload.simulated_active_resources
        }
        store["queue_status"][service_id] = q_stat
    else:
        q_stat["people_waiting"] = payload.simulated_people_waiting
        q_stat["active_resources"] = payload.simulated_active_resources
        q_stat["average_service_time"] = payload.simulated_avg_service_time
        q_stat["updated_at"] = datetime.now().isoformat()

    return {
        "message": "Simulation parameters successfully applied to live operational queue.",
        "queue_status": q_stat
    }
