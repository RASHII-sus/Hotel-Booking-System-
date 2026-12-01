import json
import sqlite3
from contextlib import contextmanager

from app.config import Config

SEED_ROOMS = [
    *[("Standard", f"10{i}", 800.0, ["TV", "WiFi", "AC"]) for i in range(1, 6)],
    *[("Deluxe", f"20{i}", 1200.0, ["TV", "WiFi", "AC", "Mini Fridge", "City View"]) for i in range(1, 7)],
    *[("Premium", f"30{i}", 1800.0, ["TV", "WiFi", "AC", "Mini Bar", "Balcony", "Ocean View"]) for i in range(1, 5)],
    *[
        ("Executive Suite", f"40{i}", 2500.0, ["TV", "WiFi", "AC", "Mini Bar", "Living Room", "Kitchenette", "City View"])
        for i in range(1, 4)
    ],
    *[
        (
            "Luxury Suite",
            f"50{i}",
            3500.0,
            ["TV", "WiFi", "AC", "Mini Bar", "Living Room", "Kitchenette", "Jacuzzi", "Ocean View"],
        )
        for i in range(1, 3)
    ],
]


@contextmanager
def get_connection():
    """Yield a transactional SQLite connection and always close it cleanly."""
    Config.DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(Config.DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Create schema if absent, apply safe column migrations, and seed initial room inventory."""
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS rooms (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                room_number TEXT NOT NULL UNIQUE,
                room_type TEXT NOT NULL,
                price REAL NOT NULL CHECK (price > 0),
                is_available INTEGER NOT NULL DEFAULT 1,
                maintenance INTEGER NOT NULL DEFAULT 0,
                amenities TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                contact_details TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS reservations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                reservation_id TEXT NOT NULL UNIQUE,
                customer_id INTEGER NOT NULL,
                room_id INTEGER NOT NULL,
                start_date TEXT NOT NULL,
                end_date TEXT NOT NULL,
                nights INTEGER NOT NULL,
                total_amount REAL NOT NULL,
                status TEXT NOT NULL DEFAULT 'CONFIRMED',
                created_at TEXT NOT NULL,
                FOREIGN KEY (customer_id) REFERENCES customers(id),
                FOREIGN KEY (room_id) REFERENCES rooms(id)
            );

            CREATE TABLE IF NOT EXISTS support_tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_id TEXT NOT NULL UNIQUE,
                guest_name TEXT NOT NULL,
                room_number TEXT NOT NULL,
                category TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'OPEN',
                created_at TEXT NOT NULL
            );
            """
        )

        cols = [r["name"] for r in conn.execute("PRAGMA table_info(rooms)").fetchall()]
        if "maintenance" not in cols:
            conn.execute("ALTER TABLE rooms ADD COLUMN maintenance INTEGER NOT NULL DEFAULT 0")

        existing = conn.execute("SELECT COUNT(*) FROM rooms").fetchone()[0]
        if existing == 0:
            conn.executemany(
                "INSERT INTO rooms (room_number, room_type, price, is_available, maintenance, amenities) VALUES (?, ?, ?, 1, 0, ?)",
                [(num, rtype, price, json.dumps(amenities)) for rtype, num, price, amenities in SEED_ROOMS],
            )
