# QueueLess — Universal Queue Intelligence Platform

> *"Don't just wait. Know when to wait."*

QueueLess is a complete, production-quality, service-agnostic MVP web application designed for cafes, restaurants, hospitals, banks, government offices, universities, diagnostic centers, salons, and service centers.

---

## 1. Product Concept & Problem
Traditional queue management systems tell users:
> *"You are #147."*

QueueLess tells users:
> *"You are #147. There are 39 people ahead of you. Your estimated wait is 45–60 minutes. You have 30 minutes available. We recommend coming later or booking a slot."*

QueueLess helps users answer:
- How long will I wait?
- Should I wait now or come back later?
- When is the best time to visit?
- Can I reserve a slot or join remotely?
- What happens if another counter opens?

---

## 2. Core Features
- **Service-Agnostic Architecture**: Unified logic handling Cafés, Hospitals (OPD), Banks, Government Offices, and Universities.
- **Queue Intelligence Engine**: Base & adjusted wait predictions with transparent visual breakdowns.
- **Queue Health Classifier**: LOW (0–20m 🟢), MODERATE (20–60m 🟡), HIGH (60–120m 🟠), CRITICAL (120m+ 🔴).
- **"Should I Wait?" Decision Engine**: Matches customer available time against predicted wait ranges.
- **Combined Best-Time Engine**: Merges business preferred hours with empirical historical observations.
- **Reservation System**: Slot capacity management with overbooking prevention and reference code generation (`QL-4A82K`).
- **Remote Virtual Queue**: Remote token issuance (`OPD-#147`) with live token tracking and arrival guidance.
- **What-If Operational Simulator**: Primary differentiator allowing managers to simulate adding counters with instant percentage wait deltas and direct database application.
- **Analytics & History**: Hourly wait trends, daily customer throughput, and abandonment rates via interactive Recharts.

---

## 3. Technology Stack
- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Recharts, Framer Motion, Lucide Icons.
- **Backend**: FastAPI, Python 3.11+, Pydantic v2, PyTest, Unittest.
- **Database & Auth**: Supabase PostgreSQL, Supabase Auth, Row Level Security (RLS).
- **Infrastructure**: Docker, Docker Compose.

---

## 4. Demo Credentials & Seed Data
Pre-populated with 6 realistic businesses (Bean & Brew, The Green Table, CityCare Hospital, MetroBank, Citizen Service Centre, Campus Administration), complete with services, counters, reservation slots, and 30-day synthetic queue event history.

### Business Admin Demo Login
- **URL**: `http://localhost:3000/business/login`
- **Email**: `admin@beanbrew.demo`
- **Password**: `DemoPassword123!`

---

## 5. Quick Start Instructions

### Running via Docker Compose
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API Docs: `http://localhost:8000/docs`

### Running Backend Locally
```bash
cd backend
python -m unittest discover -s app/tests
uvicorn app.main:app --reload --port 8000
```

### Running Frontend Locally
```bash
cd frontend
npm install
npm run dev
```

---

## 6. API Endpoints
- `POST /api/auth/login`: Login & issue JWT tokens
- `GET /api/services`: List services with search & capability filters
- `GET /api/services/{id}`: Detailed queue stats & resources
- `POST /api/queue/estimate`: Explainable wait breakdown & decision engine
- `POST /api/queue/simulate`: Model What-If operational changes
- `GET /api/queue/best-times`: Combined business + empirical best times
- `GET /api/queue/analytics`: Hourly & daily queue metrics
- `POST /api/reservations`: Book slot with capacity checks
- `POST /api/virtual-queue/join`: Join remote queue & receive token
- `PATCH /api/admin/queue/{id}`: Admin update live queue state
- `POST /api/admin/simulator/apply`: Apply simulation to live queue

---

## 7. License
MIT License.
