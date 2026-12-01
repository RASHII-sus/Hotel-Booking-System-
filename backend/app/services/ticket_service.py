from datetime import datetime

from app.db import get_connection
from app.errors import NotFoundError, ValidationError
from app.services.mappers import ticket_to_dict


def list_support_tickets() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM support_tickets ORDER BY id DESC").fetchall()
        return [ticket_to_dict(r) for r in rows]


def create_support_ticket(payload: dict) -> dict:
    guest_name = (payload.get("guestName") or "").strip()
    room_number = (payload.get("roomNumber") or "Front Desk").strip()
    category = (payload.get("category") or "Concierge").strip()
    message = (payload.get("message") or "").strip()
    if not guest_name or not message:
        raise ValidationError("Guest name and request details are required.")

    now_iso = datetime.now().isoformat(timespec="seconds")
    with get_connection() as conn:
        last_id = conn.execute("SELECT COALESCE(MAX(id), 0) FROM support_tickets").fetchone()[0]
        ticket_id = f"TKT{101 + last_id}"
        conn.execute(
            """
            INSERT INTO support_tickets (ticket_id, guest_name, room_number, category, message, status, created_at)
            VALUES (?, ?, ?, ?, ?, 'OPEN', ?)
            """,
            (ticket_id, guest_name, room_number, category, message, now_iso),
        )
        row = conn.execute("SELECT * FROM support_tickets WHERE ticket_id = ?", (ticket_id,)).fetchone()
        return ticket_to_dict(row)


def resolve_support_ticket(ticket_id: str) -> dict:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM support_tickets WHERE ticket_id = ?", (ticket_id,)).fetchone()
        if not row:
            raise NotFoundError(f"Ticket {ticket_id} not found.")
        next_status = "RESOLVED" if row["status"] == "OPEN" else "OPEN"
        conn.execute("UPDATE support_tickets SET status = ? WHERE id = ?", (next_status, row["id"]))
        updated = conn.execute("SELECT * FROM support_tickets WHERE id = ?", (row["id"],)).fetchone()
        return ticket_to_dict(updated)
