import json

from app.db import get_connection
from app.services.mappers import reservation_to_dict


def get_dashboard_data() -> dict:
    with get_connection() as conn:
        rooms = conn.execute("SELECT * FROM rooms ORDER BY room_number").fetchall()
        reservations = conn.execute(
            """
            SELECT r.*, c.name AS customer_name, c.contact_details,
                   rm.room_number, rm.room_type, rm.price AS room_price
            FROM reservations r
            JOIN customers c ON c.id = r.customer_id
            JOIN rooms rm ON rm.id = r.room_id
            ORDER BY r.id DESC
            """
        ).fetchall()

        total_rooms = len(rooms)
        available_rooms = sum(1 for r in rooms if r["is_available"] and not r["maintenance"])
        maintenance_rooms = sum(1 for r in rooms if r["maintenance"])
        occupied_rooms = total_rooms - available_rooms - maintenance_rooms
        active_reservations = sum(1 for r in reservations if r["status"] in ("CONFIRMED", "CHECKED_IN"))
        checked_in_count = sum(1 for r in reservations if r["status"] == "CHECKED_IN")
        total_revenue = sum(r["total_amount"] for r in reservations if r["status"] != "CANCELLED")
        customer_count = conn.execute("SELECT COUNT(*) FROM customers").fetchone()[0]
        open_tickets = conn.execute("SELECT COUNT(*) FROM support_tickets WHERE status = 'OPEN'").fetchone()[0]

        summary_map: dict[str, dict] = {}
        for room in rooms:
            rt = room["room_type"]
            if rt not in summary_map:
                summary_map[rt] = {
                    "roomType": rt,
                    "price": room["price"],
                    "amenities": json.loads(room["amenities"]),
                    "totalRooms": 0,
                    "availableRooms": 0,
                    "revenue": 0.0,
                }
            summary_map[rt]["totalRooms"] += 1
            if room["is_available"] and not room["maintenance"]:
                summary_map[rt]["availableRooms"] += 1

        status_counts = {"CONFIRMED": 0, "CHECKED_IN": 0, "CHECKED_OUT": 0, "CANCELLED": 0}
        for res in reservations:
            status_counts[res["status"]] = status_counts.get(res["status"], 0) + 1
            if res["status"] != "CANCELLED" and res["room_type"] in summary_map:
                summary_map[res["room_type"]]["revenue"] += res["total_amount"]

        return {
            "stats": {
                "totalRooms": total_rooms,
                "availableRooms": available_rooms,
                "occupiedRooms": occupied_rooms,
                "maintenanceRooms": maintenance_rooms,
                "occupancyRate": round((occupied_rooms / total_rooms) * 100, 1) if total_rooms else 0,
                "activeReservations": active_reservations,
                "checkedInGuests": checked_in_count,
                "totalReservations": len(reservations),
                "totalRevenue": total_revenue,
                "totalCustomers": customer_count,
                "openTickets": open_tickets,
            },
            "statusCounts": status_counts,
            "roomSummaries": list(summary_map.values()),
            "recentReservations": [reservation_to_dict(row) for row in reservations[:6]],
        }
