# Grand Horizon — Hotel Booking System

Full-stack **React + CSS + Python (Flask + SQLite)** hospitality operations suite built around the domain rules of the original Java console application (`java code/`), with persistent disk storage, interactive 2D/3D UI transitions, and isolated print-ready invoicing.

---

## Project Architecture

```text
Hotel Boking System/
├── .editorconfig
├── .env.example
├── .gitignore
├── README.md
├── start_gui.bat                  # One-click Windows production launcher
├── scripts/
│   ├── dev.ps1                    # Concurrent Flask API + Vite HMR dev runner
│   └── test.ps1                   # Full backend test suite + frontend build check
├── backend/
│   ├── run.py                     # WSGI/dev entrypoint
│   ├── pyproject.toml             # Project & test runner configuration
│   ├── requirements.txt
│   ├── data/
│   │   └── hotel_booking.db       # SQLite persistence (auto-created & seeded)
│   ├── app/
│   │   ├── __init__.py            # Flask application factory, CORS, SPA fallback
│   │   ├── config.py              # Environment-driven configuration
│   │   ├── db.py                  # Transactional SQLite context manager & schema
│   │   ├── errors.py              # Domain exceptions (ValidationError, NotFoundError)
│   │   ├── validators.py          # Shared input & date validation helpers
│   │   ├── services/              # Pure business logic & data access
│   │   │   ├── mappers.py
│   │   │   ├── dashboard_service.py
│   │   │   ├── room_service.py
│   │   │   ├── reservation_service.py
│   │   │   ├── customer_service.py
│   │   │   └── ticket_service.py
│   │   └── routes/                # Thin Flask Blueprints per resource
│   │       ├── __init__.py
│   │       ├── health.py
│   │       ├── dashboard.py
│   │       ├── rooms.py
│   │       ├── reservations.py
│   │       ├── customers.py
│   │       └── tickets.py
│   └── tests/                     # Domain-isolated API test suite
│       ├── base.py
│       ├── test_rooms.py
│       ├── test_reservations.py
│       ├── test_customers.py
│       └── test_tickets.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js             # Proxies /api -> http://127.0.0.1:5000
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                # Root coordinator & modal state
│       ├── services/api.js        # REST client, PKR formatter, CSV export
│       ├── utils/date.js          # Date calculation utilities
│       ├── views/                 # Feature views (Dashboard, Rooms, Reservations, Guests, Support)
│       ├── components/
│       │   ├── layout/            # Sidebar, Topbar
│       │   ├── ui/                # Icons, TiltCard (3D), Toast
│       │   └── modals/            # BookingModal, EditDatesModal, InvoiceModal, AddRoomModal, AddGuestModal
│       └── styles/                # tokens, animations, layout, components, print isolation
└── java code/                     # Original Java CLI reference implementation
```

---

## Quick Start

### Production Mode (Single Server)
Double-click **`start_gui.bat`** or run:
```powershell
cd backend
python run.py
```
Open **http://127.0.0.1:5000**.

### Development Mode (Hot Reload)
```powershell
.\scripts\dev.ps1
```
Opens Vite dev server on **http://localhost:5173** proxying `/api` to Flask on `:5000`.

### Run Tests & Build Verification
```powershell
.\scripts\test.ps1
```

---

## REST API Surface

| Resource | Endpoints |
| :--- | :--- |
| Health | `GET /api/health` |
| Dashboard | `GET /api/dashboard` |
| Rooms | `GET /api/rooms`, `POST /api/rooms`, `PATCH /api/rooms/<room_number>` |
| Reservations | `GET /api/reservations`, `POST /api/reservations`, `PATCH /api/reservations/<id>`, `POST /api/reservations/<id>/(checkin\|checkout\|cancel)`, `GET /api/reservations/<id>/invoice` |
| Customers | `GET /api/customers`, `POST /api/customers`, `PATCH /api/customers/<id>` |
| Support Tickets | `GET /api/tickets`, `POST /api/tickets`, `POST /api/tickets/<id>/toggle` |
