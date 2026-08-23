from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional, List
from app.api.deps import get_db_store
from app.engines.queue_engine import calculate_adjusted_wait, calculate_queue_health

router = APIRouter(prefix="/api/services", tags=["Service Discovery"])

@router.get("")
def list_services(
    search: Optional[str] = None,
    business_type: Optional[str] = None,
    reservation_enabled: Optional[bool] = None,
    virtual_queue_enabled: Optional[bool] = None,
    store=Depends(get_db_store)
):
    """
    Service discovery endpoint with filtering by search term, business type, and capabilities.
    No location tracking, maps, or GPS dependencies.
    """
    services = store.get("services", [])
    result = []

    for s in services:
        b_type = s.get("business_type", "")
        b_name = s.get("business_name", "")
        s_name = s.get("name", "")

        # Filter by search string
        if search:
            q = search.lower()
            if q not in b_name.lower() and q not in s_name.lower() and q not in b_type.lower():
                continue

        # Filter by business type
        if business_type and business_type.lower() != "all":
            if business_type.lower() not in b_type.lower():
                continue

        # Filter by capabilities
        if reservation_enabled is not None and s.get("reservation_enabled") != reservation_enabled:
            continue

        if virtual_queue_enabled is not None and s.get("virtual_queue_enabled") != virtual_queue_enabled:
            continue

        # Attach real-time queue estimate
        q_stat = store.get("queue_status", {}).get(s["id"], {})
        people_waiting = q_stat.get("people_waiting", 10)
        avg_service_time = q_stat.get("average_service_time", s.get("average_service_time", 3.0))
        active_resources = q_stat.get("active_resources", 1)

        min_wait, max_wait, avg_wait = calculate_adjusted_wait(
            people_ahead=people_waiting,
            avg_service_time=avg_service_time,
            active_resources=active_resources
        )
        health = calculate_queue_health(min_wait)

        service_card = {
            "id": s["id"],
            "business_id": s["business_id"],
            "business_name": b_name,
            "business_type": b_type,
            "name": s_name,
            "description": s.get("description"),
            "queue_enabled": s.get("queue_enabled", True),
            "reservation_enabled": s.get("reservation_enabled", True),
            "virtual_queue_enabled": s.get("virtual_queue_enabled", True),
            "walk_in_enabled": s.get("walk_in_enabled", True),
            "current_people_waiting": people_waiting,
            "estimated_wait_range": f"{min_wait}–{max_wait} min",
            "estimated_wait_min": min_wait,
            "estimated_wait_max": max_wait,
            "queue_health": health
        }
        result.append(service_card)

    return result

@router.get("/{service_id}")
def get_service_details(service_id: str, store=Depends(get_db_store)):
    services = store.get("services", [])
    service = next((s for s in services if s["id"] == service_id), None)
    
    if not service:
        raise HTTPException(status_code=404, detail="Service not found.")

    q_stat = store.get("queue_status", {}).get(service_id, {})
    people_waiting = q_stat.get("people_waiting", 12)
    avg_service_time = q_stat.get("average_service_time", service.get("average_service_time", 3.0))
    active_resources = q_stat.get("active_resources", 2)
    current_token = q_stat.get("current_token", "#100")

    min_wait, max_wait, avg_wait = calculate_adjusted_wait(
        people_ahead=people_waiting,
        avg_service_time=avg_service_time,
        active_resources=active_resources
    )
    health = calculate_queue_health(min_wait)

    resources = [r for r in store.get("resources", []) if r.get("service_id") == service_id]
    best_times = [bt for bt in store.get("business_best_times", []) if bt.get("service_id") == service_id]

    return {
        "service": service,
        "live_queue": {
            "current_token": current_token,
            "people_waiting": people_waiting,
            "people_served": q_stat.get("people_served", 85),
            "active_resources": active_resources,
            "avg_service_time": avg_service_time,
            "estimated_wait_range": f"{min_wait}–{max_wait} min",
            "estimated_wait_min": min_wait,
            "estimated_wait_max": max_wait,
            "estimated_wait_avg": avg_wait,
            "health": health
        },
        "resources": resources,
        "best_times": best_times
    }
