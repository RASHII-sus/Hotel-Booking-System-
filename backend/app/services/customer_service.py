from datetime import datetime

from app.db import get_connection
from app.errors import NotFoundError, ValidationError
from app.services.mappers import reservation_to_dict
from app.services.reservation_service import RESERVATION_JOIN_SQL
from app.validators import validate_contact, validate_customer_name


def _build_customer_dict(conn, customer_row) -> dict:
    bookings = conn.execute(
        f"{RESERVATION_JOIN_SQL} WHERE r.customer_id = ? ORDER BY r.id DESC",
        (customer_row["id"],),
    ).fetchall()
    total_spent = sum(b["total_amount"] for b in bookings if b["status"] != "CANCELLED")
    return {
        "id": customer_row["id"],
        "name": customer_row["name"],
        "contactDetails": customer_row["contact_details"],
        "createdAt": customer_row["created_at"],
        "bookingCount": len(bookings),
        "totalSpent": total_spent,
        "bookings": [reservation_to_dict(b) for b in bookings],
    }


def list_customers(search: str = "") -> list[dict]:
    with get_connection() as conn:
        query = "SELECT * FROM customers WHERE 1=1"
        params: list = []
        if search.strip():
            term = f"%{search.strip()}%"
            query += " AND (LOWER(name) LIKE LOWER(?) OR contact_details LIKE ?)"
            params.extend([term, term])
        query += " ORDER BY id DESC"
        customers = conn.execute(query, params).fetchall()
        return [_build_customer_dict(conn, c) for c in customers]


def create_customer(name: str, contact_details: str) -> dict:
    clean_name = validate_customer_name(name)
    clean_contact = validate_contact(contact_details)

    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM customers WHERE LOWER(name) = LOWER(?) AND contact_details = ?",
            (clean_name, clean_contact),
        ).fetchone()
        if existing:
            raise ValidationError("A guest with the same name and contact already exists.")
        now_iso = datetime.now().isoformat(timespec="seconds")
        cursor = conn.execute(
            "INSERT INTO customers (name, contact_details, created_at) VALUES (?, ?, ?)",
            (clean_name, clean_contact, now_iso),
        )
        row = conn.execute("SELECT * FROM customers WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return _build_customer_dict(conn, row)


def update_customer(customer_id: int, new_contact: str, new_name: str | None = None) -> dict:
    clean_contact = validate_contact(new_contact)

    with get_connection() as conn:
        customer = conn.execute("SELECT * FROM customers WHERE id = ?", (customer_id,)).fetchone()
        if not customer:
            raise NotFoundError("Customer not found.")
        target_name = customer["name"]
        if new_name is not None and new_name.strip():
            target_name = validate_customer_name(new_name)
        conn.execute(
            "UPDATE customers SET name = ?, contact_details = ? WHERE id = ?",
            (target_name, clean_contact, customer_id),
        )
        updated = conn.execute("SELECT * FROM customers WHERE id = ?", (customer_id,)).fetchone()
        return _build_customer_dict(conn, updated)
