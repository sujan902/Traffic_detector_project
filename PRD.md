# QueueLess Product Requirements Document (PRD)

> **Tagline:** *"Don't just wait. Know when to wait."*

QueueLess is a universal, service-agnostic queue intelligence, slot reservation, remote queue tracking, and operational decision platform.

---

## 1. Core Architecture Blueprint

QueueLess uses a **Service-Agnostic Abstraction Hierarchy**:

```
Business (Café, Hospital, Bank, Government Office, University)
    ↓
Service (Ordering, OPD Registration, Teller Service, Document Verification)
    ↓
Queue Status (People Waiting, Current Token, Active Counters, Avg Speed)
    ↓
Resources / Counters (Cashier, Doctor, Teller Desk, Registration Window)
    ↓
Customers (Reservations & Virtual Queue Tokens)
```

---

## 2. Key Modules & Physics Engines

### Queue Engine (`backend/app/engines/queue_engine.py`)
- Base calculation: `(People Ahead × Service Speed) ÷ Active Counters`.
- Adjusted calculation: Applies resource efficiency factors, uncertainty bounds (min-max range, e.g. 45–60 min), and dropout adjustments (~5%).
- Queue Health Classification: `LOW` (0–20m 🟢), `MODERATE` (20–60m 🟡), `HIGH` (60–120m 🟠), `CRITICAL` (120m+ 🔴).
- "Should I Wait?" Calculator: Evaluates user available time against predicted wait range.

### Best-Time Engine (`backend/app/engines/best_time_engine.py`)
- Business-Defined Windows: Manually configured optimal staffing windows.
- Historical Learning: Empirical hourly wait aggregations over synthetic queue event logs.
- Confidence Thresholds:
  - `<20 observations`: Insufficient Data (Cold Start)
  - `20–100`: Early Pattern
  - `100–500`: Moderate Confidence
  - `500+`: High Confidence
- Combined Recommendation: Merges business preference with empirical historical best windows without overriding business input.

### Reservation Engine (`backend/app/engines/reservation_engine.py`)
- Overbooking Guard: Rejects bookings where `reserved_count + requested > capacity`.
- Reference Code Generator: Produces alphanumeric codes (`QL-4A82K`).
- Slot Reclaiming: Capacity automatically released upon cancellation.

### What-If Simulator Engine (`backend/app/engines/simulation_engine.py`)
- Simulates counter additions/closures, queue surges, and service speed changes.
- Computes percentage reduction/increase (e.g. -32% reduction) and health state transitions.
- "Apply Simulation": Updates live operational database state directly.

---

## 3. Database Schema & RLS Security

- PostgreSQL tables: `profiles`, `businesses`, `business_members`, `services`, `resources`, `queue_status`, `queue_history`, `reservation_slots`, `reservations`, `virtual_queue_entries`, `business_best_times`, `queue_events`.
- Supabase Row Level Security (RLS) policies enforce customer data privacy and business isolation.
