import json
import sqlite3


def room_to_dict(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "roomNumber": row["room_number"],
        "roomType": row["room_type"],
        "price": row["price"],
        "isAvailable": bool(row["is_available"]) and not bool(row["maintenance"]),
        "maintenance": bool(row["maintenance"]),
        "amenities": json.loads(row["amenities"]),
    }


def reservation_to_dict(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "reservationId": row["reservation_id"],
        "customerId": row["customer_id"],
        "customerName": row["customer_name"],
        "contactDetails": row["contact_details"],
        "roomId": row["room_id"],
        "roomNumber": row["room_number"],
        "roomType": row["room_type"],
        "roomPrice": row["room_price"],
        "startDate": row["start_date"],
        "endDate": row["end_date"],
        "nights": row["nights"],
        "totalAmount": row["total_amount"],
        "status": row["status"],
        "createdAt": row["created_at"],
    }


def ticket_to_dict(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "ticketId": row["ticket_id"],
        "guestName": row["guest_name"],
        "roomNumber": row["room_number"],
        "category": row["category"],
        "message": row["message"],
        "status": row["status"],
        "createdAt": row["created_at"],
    }
