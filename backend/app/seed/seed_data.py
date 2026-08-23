"""
Seed & Demo Data Generator for QueueLess.

Pre-populates 6 realistic service businesses across diverse verticals with initial services,
resources, queue states, reservation slots, business-defined best times, sample customer reservations,
virtual queue entries, and 30-day synthetic historical queue events.

Demo Business Account:
Email: admin@beanbrew.demo
Password: DemoPassword123!
"""

import uuid
from datetime import datetime, timedelta, date, time
from typing import Dict, List, Any

# Pre-defined UUIDs for reliable demo data linking
DEMO_USER_ID = "00000000-0000-0000-0000-000000000001"
CUSTOMER_USER_ID = "00000000-0000-0000-0000-000000000002"

DEMO_PROFILES = [
    {
        "id": DEMO_USER_ID,
        "full_name": "Bean & Brew Manager",
        "email": "admin@beanbrew.demo",
        "role": "BUSINESS_ADMIN",
    },
    {
        "id": CUSTOMER_USER_ID,
        "full_name": "Alex Johnson",
        "email": "alex@customer.demo",
        "role": "CUSTOMER",
    }
]

DEMO_BUSINESSES = [
    {
        "id": "11111111-1111-1111-1111-111111111111",
        "name": "Bean & Brew",
        "type": "Café",
        "description": "Artisanal espresso, fresh pastries, and comfortable workspace.",
        "owner_id": DEMO_USER_ID,
        "services": [
            {
                "id": "s1111111-1111-1111-1111-111111111111",
                "name": "Ordering & Pickup",
                "description": "Order coffee, snacks, and pick up counter items.",
                "average_service_time": 2.5,
                "capacity": 40,
                "queue_enabled": True,
                "reservation_enabled": True,
                "virtual_queue_enabled": True,
                "walk_in_enabled": True,
                "queue_status": {
                    "current_token": "#147",
                    "people_waiting": 18,
                    "people_served": 142,
                    "average_service_time": 2.5,
                    "active_resources": 2
                },
                "resources": [
                    {"id": "r101", "name": "Express Counter 1", "type": "Cashier", "status": "ACTIVE", "average_service_time": 2.0},
                    {"id": "r102", "name": "Express Counter 2", "type": "Cashier", "status": "ACTIVE", "average_service_time": 2.5},
                    {"id": "r103", "name": "Pastry Station", "type": "Counter", "status": "CLOSED", "average_service_time": 3.0}
                ],
                "best_times": [
                    {"day_of_week": "All", "start_time": "15:00", "end_time": "17:00", "notes": "Staffing is highest between 3–5 PM."}
                ]
            }
        ]
    },
    {
        "id": "22222222-2222-2222-2222-222222222222",
        "name": "The Green Table",
        "type": "Restaurant",
        "description": "Organic farm-to-table dining experience with seasonal menus.",
        "owner_id": DEMO_USER_ID,
        "services": [
            {
                "id": "s2222222-2222-2222-2222-222222222222",
                "name": "Dinner Table Reservation",
                "description": "Indoor dining seating for groups and couples.",
                "average_service_time": 45.0,
                "capacity": 60,
                "queue_enabled": True,
                "reservation_enabled": True,
                "virtual_queue_enabled": True,
                "walk_in_enabled": True,
                "queue_status": {
                    "current_token": "T-34",
                    "people_waiting": 8,
                    "people_served": 55,
                    "average_service_time": 45.0,
                    "active_resources": 5
                },
                "resources": [
                    {"id": "r201", "name": "Main Dining Hall", "type": "Table Group", "status": "ACTIVE", "average_service_time": 45.0},
                    {"id": "r202", "name": "Patio Seating", "type": "Table Group", "status": "ACTIVE", "average_service_time": 40.0}
                ],
                "best_times": [
                    {"day_of_week": "Friday", "start_time": "17:00", "end_time": "18:30", "notes": "Early dinner slot before evening rush."}
                ]
            }
        ]
    },
    {
        "id": "33333333-3333-3333-3333-333333333333",
        "name": "CityCare Hospital",
        "type": "Hospital",
        "description": "Multi-specialty healthcare and outpatient clinic.",
        "owner_id": DEMO_USER_ID,
        "services": [
            {
                "id": "s3333333-3333-3333-3333-333333333333",
                "name": "OPD Registration",
                "description": "Outpatient consultation booking & general triage registration.",
                "average_service_time": 6.0,
                "capacity": 100,
                "queue_enabled": True,
                "reservation_enabled": True,
                "virtual_queue_enabled": True,
                "walk_in_enabled": True,
                "queue_status": {
                    "current_token": "OPD-#147",
                    "people_waiting": 23,
                    "people_served": 98,
                    "average_service_time": 6.0,
                    "active_resources": 3
                },
                "resources": [
                    {"id": "r301", "name": "Doctor Desk 1 (General)", "type": "Doctor", "status": "ACTIVE", "average_service_time": 6.0},
                    {"id": "r302", "name": "Doctor Desk 2 (Pediatrics)", "type": "Doctor", "status": "ACTIVE", "average_service_time": 7.0},
                    {"id": "r303", "name": "Doctor Desk 3 (Triage)", "type": "Doctor", "status": "ACTIVE", "average_service_time": 5.0}
                ],
                "best_times": [
                    {"day_of_week": "All", "start_time": "14:00", "end_time": "16:00", "notes": "Post-lunch outpatient hours have lower wait times."}
                ]
            }
        ]
    },
    {
        "id": "44444444-4444-4444-4444-444444444444",
        "name": "MetroBank",
        "type": "Bank",
        "description": "Full-service retail banking, teller services, and financial advisory.",
        "owner_id": DEMO_USER_ID,
        "services": [
            {
                "id": "s4444444-4444-4444-4444-444444444444",
                "name": "General Banking & Teller",
                "description": "Deposits, withdrawals, wire transfers, and account services.",
                "average_service_time": 4.5,
                "capacity": 80,
                "queue_enabled": True,
                "reservation_enabled": True,
                "virtual_queue_enabled": True,
                "walk_in_enabled": True,
                "queue_status": {
                    "current_token": "B-88",
                    "people_waiting": 14,
                    "people_served": 110,
                    "average_service_time": 4.5,
                    "active_resources": 2
                },
                "resources": [
                    {"id": "r401", "name": "Teller Counter 1", "type": "Counter", "status": "ACTIVE", "average_service_time": 4.0},
                    {"id": "r402", "name": "Teller Counter 2", "type": "Counter", "status": "ACTIVE", "average_service_time": 5.0}
                ],
                "best_times": [
                    {"day_of_week": "All", "start_time": "10:30", "end_time": "11:30", "notes": "Between morning open and lunch rush."}
                ]
            }
        ]
    },
    {
        "id": "55555555-5555-5555-5555-555555555555",
        "name": "Citizen Service Centre",
        "type": "Government Office",
        "description": "Public civil registration, ID cards, licensing, and document verification.",
        "owner_id": DEMO_USER_ID,
        "services": [
            {
                "id": "s5555555-5555-5555-5555-555555555555",
                "name": "Document Verification",
                "description": "Verification of official identity documents and application submission.",
                "average_service_time": 8.0,
                "capacity": 150,
                "queue_enabled": True,
                "reservation_enabled": True,
                "virtual_queue_enabled": True,
                "walk_in_enabled": True,
                "queue_status": {
                    "current_token": "G-204",
                    "people_waiting": 39,
                    "people_served": 185,
                    "average_service_time": 8.0,
                    "active_resources": 2
                },
                "resources": [
                    {"id": "r501", "name": "Verification Desk A", "type": "Service Desk", "status": "ACTIVE", "average_service_time": 8.0},
                    {"id": "r502", "name": "Verification Desk B", "type": "Service Desk", "status": "ACTIVE", "average_service_time": 8.0}
                ],
                "best_times": [
                    {"day_of_week": "All", "start_time": "08:30", "end_time": "09:30", "notes": "Immediately upon opening before midday backlog."}
                ]
            }
        ]
    },
    {
        "id": "66666666-6666-6666-6666-666666666666",
        "name": "Campus Administration",
        "type": "University",
        "description": "Student enrollment, transcript requests, and financial aid counter.",
        "owner_id": DEMO_USER_ID,
        "services": [
            {
                "id": "s6666666-6666-6666-6666-666666666666",
                "name": "Student Registrar Services",
                "description": "Course registration assistance, ID issuance, and official transcripts.",
                "average_service_time": 5.0,
                "capacity": 120,
                "queue_enabled": True,
                "reservation_enabled": True,
                "virtual_queue_enabled": True,
                "walk_in_enabled": True,
                "queue_status": {
                    "current_token": "UNI-62",
                    "people_waiting": 12,
                    "people_served": 89,
                    "average_service_time": 5.0,
                    "active_resources": 3
                },
                "resources": [
                    {"id": "r601", "name": "Window 1 (Transcripts)", "type": "Service Desk", "status": "ACTIVE", "average_service_time": 4.0},
                    {"id": "r602", "name": "Window 2 (Enrollment)", "type": "Service Desk", "status": "ACTIVE", "average_service_time": 6.0}
                ],
                "best_times": [
                    {"day_of_week": "All", "start_time": "13:00", "end_time": "14:30", "notes": "Early afternoon after morning class periods."}
                ]
            }
        ]
    }
]

def generate_synthetic_history(service_id: str, days: int = 30) -> List[Dict[str, Any]]:
    """Generates realistic 30-day historical queue records for analytics and learning demonstration."""
    history = []
    base_date = datetime.now() - timedelta(days=days)

    for d in range(days):
        current_day = base_date + timedelta(days=d)
        # Generate 8 hourly snapshots per day (9 AM to 5 PM)
        for hour in range(9, 17):
            timestamp = current_day.replace(hour=hour, minute=0, second=0)
            
            # Peak hours around 12-2 PM
            is_peak = (12 <= hour <= 14)
            people_waiting = 25 if is_peak else (8 if hour < 11 else 12)
            people_served = 20 if is_peak else 15
            abandonments = 3 if is_peak else 1
            actual_wait = (people_waiting * 2.5) / 2.0

            history.append({
                "id": str(uuid.uuid4()),
                "service_id": service_id,
                "timestamp": timestamp.isoformat(),
                "hour": hour,
                "hour_str": f"{hour:02d}:00",
                "day_of_week": current_day.strftime("%A"),
                "people_waiting": people_waiting,
                "people_entered": people_waiting + people_served,
                "people_served": people_served,
                "average_service_time": 2.5,
                "active_resources": 2,
                "abandonments": abandonments,
                "actual_wait_time": round(actual_wait, 1)
            })
    return history

def get_demo_seed_store() -> Dict[str, Any]:
    """Builds the complete initial in-memory data store for standalone backend mode."""
    store = {
        "profiles": DEMO_PROFILES.copy(),
        "businesses": DEMO_BUSINESSES.copy(),
        "services": [],
        "resources": [],
        "queue_status": {},
        "reservation_slots": [],
        "reservations": [
            {
                "id": "res-101",
                "service_id": "s1111111-1111-1111-1111-111111111111",
                "business_name": "Bean & Brew",
                "service_name": "Ordering & Pickup",
                "slot_id": "slot-1",
                "user_id": CUSTOMER_USER_ID,
                "reference_code": "QL-4A82K",
                "party_size": 3,
                "date": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
                "time": "16:00",
                "status": "CONFIRMED",
                "created_at": datetime.now().isoformat()
            }
        ],
        "virtual_queue_entries": [
            {
                "id": "vq-101",
                "service_id": "s3333333-3333-3333-3333-333333333333",
                "business_name": "CityCare Hospital",
                "service_name": "OPD Registration",
                "user_id": CUSTOMER_USER_ID,
                "token_number": "OPD-#147",
                "people_ahead": 23,
                "estimated_wait_min": 35,
                "estimated_wait_max": 45,
                "status": "WAITING",
                "joined_at": datetime.now().isoformat()
            }
        ],
        "business_best_times": [],
        "queue_history": [],
        "queue_events": []
    }

    # Flatten services, resources, queue statuses, best times
    for b in DEMO_BUSINESSES:
        for s in b.get("services", []):
            s_copy = s.copy()
            s_copy["business_id"] = b["id"]
            s_copy["business_name"] = b["name"]
            s_copy["business_type"] = b["type"]

            q_stat = s_copy.pop("queue_status", {})
            q_stat["service_id"] = s_copy["id"]
            store["queue_status"][s_copy["id"]] = q_stat

            res_list = s_copy.pop("resources", [])
            for r in res_list:
                r["business_id"] = b["id"]
                r["service_id"] = s_copy["id"]
                store["resources"].append(r)

            best_times = s_copy.pop("best_times", [])
            for bt in best_times:
                bt["id"] = str(uuid.uuid4())
                bt["business_id"] = b["id"]
                bt["service_id"] = s_copy["id"]
                store["business_best_times"].append(bt)

            store["services"].append(s_copy)

            # Populate 30 days of synthetic historical records per service
            history_records = generate_synthetic_history(s_copy["id"], days=30)
            store["queue_history"].extend(history_records)

            # Generate sample reservation slots for today and next 7 days
            for d_offset in range(8):
                slot_date = (date.today() + timedelta(days=d_offset)).isoformat()
                for hour_int in [10, 11, 14, 15, 16, 17]:
                    store["reservation_slots"].append({
                        "id": f"slot-{s_copy['id']}-{slot_date}-{hour_int}",
                        "service_id": s_copy["id"],
                        "date": slot_date,
                        "start_time": f"{hour_int:02d}:00",
                        "end_time": f"{hour_int+1:02d}:00",
                        "capacity": s_copy.get("capacity", 20),
                        "reserved_count": 3 if hour_int == 16 else 1
                    })

    return store
