import json

from app.db import get_connection
from app.errors import NotFoundError, ValidationError
from app.services.dashboard_service import get_dashboard_data
from app.services.mappers import room_to_dict
from app.validators import parse_amenities


def list_rooms(room_type: str | None = None, available_only: bool = False) -> list[dict]:
    query = "SELECT * FROM rooms WHERE 1=1"
    params: list = []
    if room_type and room_type != "All":
        query += " AND LOWER(room_type) = LOWER(?)"
        params.append(room_type)
    if available_only:
        query += " AND is_available = 1 AND maintenance = 0"
    query += " ORDER BY room_number"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        return [room_to_dict(r) for r in rows]


def list_room_summaries() -> list[dict]:
    return get_dashboard_data()["roomSummaries"]


def add_room(payload: dict) -> dict:
    room_type = (payload.get("roomType") or "").strip()
    room_number = (payload.get("roomNumber") or "").strip()
    amenities = parse_amenities(payload.get("amenities"))

    try:
        price = float(payload.get("price", 0))
    except (TypeError, ValueError) as exc:
        raise ValidationError("Room price must be a valid positive number.") from exc

    if not room_type:
        raise ValidationError("Room type cannot be empty.")
    if not room_number:
        raise ValidationError("Room number cannot be empty.")
    if price <= 0:
        raise ValidationError("Room price must be greater than zero.")

    with get_connection() as conn:
        exists = conn.execute("SELECT 1 FROM rooms WHERE room_number = ?", (room_number,)).fetchone()
        if exists:
            raise ValidationError(f"Room number {room_number} already exists.")
        conn.execute(
            "INSERT INTO rooms (room_number, room_type, price, is_available, maintenance, amenities) VALUES (?, ?, ?, 1, 0, ?)",
            (room_number, room_type, price, json.dumps(amenities)),
        )
        created = conn.execute("SELECT * FROM rooms WHERE room_number = ?", (room_number,)).fetchone()
        return room_to_dict(created)


def update_room(room_number: str, payload: dict) -> dict:
    with get_connection() as conn:
        room = conn.execute("SELECT * FROM rooms WHERE room_number = ?", (room_number,)).fetchone()
        if not room:
            raise NotFoundError(f"Room {room_number} not found.")

        price = room["price"]
        if "price" in payload and payload["price"] is not None:
            try:
                price = float(payload["price"])
            except (TypeError, ValueError) as exc:
                raise ValidationError("Price must be a valid number.") from exc
            if price <= 0:
                raise ValidationError("Price must be positive.")

        maintenance = room["maintenance"]
        if "maintenance" in payload and payload["maintenance"] is not None:
            next_maint = 1 if bool(payload["maintenance"]) else 0
            if next_maint == 1 and room["is_available"] == 0:
                raise ValidationError(
                    f"Room {room_number} has an active booking and cannot enter maintenance."
                )
            maintenance = next_maint

        amenities_json = (
            json.dumps(parse_amenities(payload["amenities"]))
            if "amenities" in payload and payload["amenities"] is not None
            else room["amenities"]
        )

        conn.execute(
            "UPDATE rooms SET price = ?, maintenance = ?, amenities = ? WHERE id = ?",
            (price, maintenance, amenities_json, room["id"]),
        )
        updated = conn.execute("SELECT * FROM rooms WHERE id = ?", (room["id"],)).fetchone()
        return room_to_dict(updated)
