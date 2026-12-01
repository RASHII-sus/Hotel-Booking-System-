from flask import Blueprint, jsonify, request

from app.services.ticket_service import (
    create_support_ticket,
    list_support_tickets,
    resolve_support_ticket,
)

tickets_bp = Blueprint("tickets", __name__, url_prefix="/api/tickets")


@tickets_bp.route("", methods=["GET", "POST"])
def tickets():
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
        return jsonify({"ticket": create_support_ticket(payload)}), 201
    return jsonify({"tickets": list_support_tickets()})


@tickets_bp.route("/<ticket_id>/toggle", methods=["POST"])
def toggle_ticket(ticket_id: str):
    return jsonify({"ticket": resolve_support_ticket(ticket_id)})
