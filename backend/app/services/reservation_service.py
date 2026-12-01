from datetime import date, datetime

from app.db import get_connection
from app.errors import NotFoundError, ValidationError
from app.services.mappers import reservation_to_dict
from app.validators import parse_stay_dates, validate_contact, validate_customer_name

RESERVATION_JOIN_SQL = """
    SELECT r.*, c.name AS customer_name, c.contact_details,
           rm.room_number, rm.room_type, rm.price AS room_price
    FROM reservations r
    JOIN customers c ON c.id = r.customer_id
    JOIN rooms rm ON rm.id = r.room_id
"""


def _generate_reservation_id(conn) -> str:
    last_id = conn.execute("SELECT COALESCE(MAX(id), 0) FROM reservations").fetchone()[0]
    candidate = 1001 + last_id
    while conn.execute("SELECT 1 FROM reservations WHERE reservation_id = ?", (f"RES{candidate}",)).fetchone():
        candidate += 1
    return f"RES{candidate}"


def _customer_total_spent(conn, customer_id: int) -> float:
    row = conn.execute(
        "SELECT COALESCE(SUM(total_amount), 0) FROM reservations WHERE customer_id = ? AND status != 'CANCELLED'",
        (customer_id,),
    ).fetchone()
    return float(row[0])


def list_reservations(search: str = "", status: str = "All") -> list[dict]:
    query = f"{RESERVATION_JOIN_SQL} WHERE 1=1"
    params: list = []
    if status and status != "All":
        query += " AND UPPER(r.status) = UPPER(?)"
        params.append(status)
    if search.strip():
        term = f"%{search.strip()}%"
        query += (
            " AND (LOWER(r.reservation_id) LIKE LOWER(?) OR LOWER(c.name) LIKE LOWER(?) "
            "OR LOWER(rm.room_number) LIKE LOWER(?) OR LOWER(rm.room_type) LIKE LOWER(?))"
        )
        params.extend([term, term, term, term])
    query += " ORDER BY r.id DESC"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        return [reservation_to_dict(r) for r in rows]


def create_reservation(payload: dict) -> dict:
    name = validate_customer_name(payload.get("customerName", ""))
    contact = validate_contact(payload.get("contactDetails", ""))
    room_type = (payload.get("roomType") or "").strip()
    room_number = (payload.get("roomNumber") or "").strip()
    start_dt, end_dt, nights = parse_stay_dates(payload.get("startDate", ""), payload.get("endDate", ""), True)

    if not room_type and not room_number:
        raise ValidationError("Please select a room type or specific room.")

    with get_connection() as conn:
        if room_number:
            room = conn.execute("SELECT * FROM rooms WHERE room_number = ?", (room_number,)).fetchone()
            if not room:
                raise NotFoundError(f"Room {room_number} not found.")
            if room["maintenance"]:
                raise ValidationError(f"Room {room_number} is currently under maintenance.")
            if not room["is_available"]:
                raise ValidationError(f"Room {room_number} is currently occupied.")
        else:
            room = conn.execute(
                "SELECT * FROM rooms WHERE LOWER(room_type) = LOWER(?) AND is_available = 1 AND maintenance = 0 ORDER BY room_number LIMIT 1",
                (room_type,),
            ).fetchone()
            if not room:
                raise ValidationError(f"No available rooms for {room_type}.")

        customer = conn.execute(
            "SELECT * FROM customers WHERE LOWER(name) = LOWER(?) AND contact_details = ?",
            (name, contact),
        ).fetchone()
        now_iso = datetime.now().isoformat(timespec="seconds")

        if customer is None:
            cursor = conn.execute(
                "INSERT INTO customers (name, contact_details, created_at) VALUES (?, ?, ?)",
                (name, contact, now_iso),
            )
            customer_id = cursor.lastrowid
        else:
            customer_id = customer["id"]

        total_amount = float(room["price"]) * nights
        res_id = _generate_reservation_id(conn)

        cursor = conn.execute(
            """
            INSERT INTO reservations (
                reservation_id, customer_id, room_id, start_date, end_date, nights, total_amount, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?)
            """,
            (res_id, customer_id, room["id"], start_dt.isoformat(), end_dt.isoformat(), nights, total_amount, now_iso),
        )
        conn.execute("UPDATE rooms SET is_available = 0 WHERE id = ?", (room["id"],))

        created_row = conn.execute(
            f"{RESERVATION_JOIN_SQL} WHERE r.id = ?", (cursor.lastrowid,)
        ).fetchone()
        total_spent = _customer_total_spent(conn, customer_id)

        return {
            "reservation": reservation_to_dict(created_row),
            "invoice": {
                "invoiceDate": date.today().isoformat(),
                "reservationId": res_id,
                "customerName": name,
                "contactDetails": contact,
                "roomNumber": room["room_number"],
                "roomType": room["room_type"],
                "nightlyRate": room["price"],
                "startDate": start_dt.isoformat(),
                "endDate": end_dt.isoformat(),
                "nights": nights,
                "currentAmount": total_amount,
                "totalAmountSpent": total_spent,
                "status": "CONFIRMED",
            },
        }


def update_reservation(reservation_id: str, payload: dict) -> dict:
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT r.*, rm.price AS room_price, rm.room_number AS current_room_number
            FROM reservations r
            JOIN rooms rm ON rm.id = r.room_id
            WHERE r.reservation_id = ?
            """,
            (reservation_id,),
        ).fetchone()
        if not row:
            raise NotFoundError(f"Reservation {reservation_id} not found.")
        if row["status"] not in ("CONFIRMED", "CHECKED_IN"):
            raise ValidationError(f"Cannot modify a reservation with status '{row['status']}'.")

        start_str = payload.get("startDate") or row["start_date"]
        end_str = payload.get("endDate") or row["end_date"]
        start_dt, end_dt, nights = parse_stay_dates(start_str, end_str, require_today_or_future=False)

        target_room_id = row["room_id"]
        target_price = float(row["room_price"])
        new_room_number = (payload.get("roomNumber") or "").strip()

        if new_room_number and new_room_number != row["current_room_number"]:
            new_room = conn.execute("SELECT * FROM rooms WHERE room_number = ?", (new_room_number,)).fetchone()
            if not new_room:
                raise NotFoundError(f"Room {new_room_number} not found.")
            if new_room["maintenance"] or not new_room["is_available"]:
                raise ValidationError(f"Room {new_room_number} is not available.")
            conn.execute("UPDATE rooms SET is_available = 1 WHERE id = ?", (row["room_id"],))
            conn.execute("UPDATE rooms SET is_available = 0 WHERE id = ?", (new_room["id"],))
            target_room_id = new_room["id"]
            target_price = float(new_room["price"])

        new_total = target_price * nights
        conn.execute(
            "UPDATE reservations SET room_id = ?, start_date = ?, end_date = ?, nights = ?, total_amount = ? WHERE id = ?",
            (target_room_id, start_dt.isoformat(), end_dt.isoformat(), nights, new_total, row["id"]),
        )
        updated = conn.execute(f"{RESERVATION_JOIN_SQL} WHERE r.id = ?", (row["id"],)).fetchone()
        return reservation_to_dict(updated)


def change_reservation_status(reservation_id: str, target_status: str) -> dict:
    if target_status not in ("CHECKED_IN", "CANCELLED", "CHECKED_OUT"):
        raise ValidationError("Unsupported status transition.")

    with get_connection() as conn:
        row = conn.execute("SELECT * FROM reservations WHERE reservation_id = ?", (reservation_id,)).fetchone()
        if not row:
            raise NotFoundError(f"Reservation {reservation_id} not found.")

        current = row["status"]
        if target_status == "CHECKED_IN" and current != "CONFIRMED":
            raise ValidationError(f"Only CONFIRMED bookings can be checked in (currently {current}).")
        if target_status == "CANCELLED" and current != "CONFIRMED":
            raise ValidationError(f"Only CONFIRMED bookings can be cancelled (currently {current}).")
        if target_status == "CHECKED_OUT" and current not in ("CONFIRMED", "CHECKED_IN"):
            raise ValidationError(f"Reservation {reservation_id} is already {current}.")

        conn.execute("UPDATE reservations SET status = ? WHERE id = ?", (target_status, row["id"]))
        if target_status in ("CANCELLED", "CHECKED_OUT"):
            conn.execute("UPDATE rooms SET is_available = 1 WHERE id = ?", (row["room_id"],))

        updated = conn.execute(f"{RESERVATION_JOIN_SQL} WHERE r.id = ?", (row["id"],)).fetchone()
        return reservation_to_dict(updated)


def get_invoice(reservation_id: str) -> dict:
    with get_connection() as conn:
        row = conn.execute(f"{RESERVATION_JOIN_SQL} WHERE r.reservation_id = ?", (reservation_id,)).fetchone()
        if not row:
            raise NotFoundError(f"Reservation {reservation_id} not found.")
        total_spent = _customer_total_spent(conn, row["customer_id"])
        return {
            "invoiceDate": row["created_at"][:10],
            "reservationId": row["reservation_id"],
            "customerName": row["customer_name"],
            "contactDetails": row["contact_details"],
            "roomNumber": row["room_number"],
            "roomType": row["room_type"],
            "nightlyRate": row["room_price"],
            "startDate": row["start_date"],
            "endDate": row["end_date"],
            "nights": row["nights"],
            "currentAmount": row["total_amount"],
            "totalAmountSpent": total_spent,
            "status": row["status"],
        }
