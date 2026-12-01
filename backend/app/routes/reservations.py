from flask import Blueprint, jsonify, request

from app.services.reservation_service import (
    change_reservation_status,
    create_reservation,
    get_invoice,
    list_reservations,
    update_reservation,
)

reservations_bp = Blueprint("reservations", __name__, url_prefix="/api/reservations")


@reservations_bp.route("", methods=["GET", "POST"])
def reservations():
    if request.method == "GET":
        search = request.args.get("search", "")
        status = request.args.get("status", "All")
        return jsonify({"reservations": list_reservations(search, status)})
    payload = request.get_json(silent=True) or {}
    return jsonify(create_reservation(payload)), 201


@reservations_bp.route("/<reservation_id>", methods=["PATCH"])
def patch_reservation(reservation_id: str):
    payload = request.get_json(silent=True) or {}
    return jsonify({"reservation": update_reservation(reservation_id, payload)})


@reservations_bp.route("/<reservation_id>/checkin", methods=["POST"])
def checkin_reservation(reservation_id: str):
    return jsonify({"reservation": change_reservation_status(reservation_id, "CHECKED_IN")})


@reservations_bp.route("/<reservation_id>/checkout", methods=["POST"])
def checkout_reservation(reservation_id: str):
    return jsonify({"reservation": change_reservation_status(reservation_id, "CHECKED_OUT")})


@reservations_bp.route("/<reservation_id>/cancel", methods=["POST"])
def cancel_reservation(reservation_id: str):
    return jsonify({"reservation": change_reservation_status(reservation_id, "CANCELLED")})


@reservations_bp.route("/<reservation_id>/invoice", methods=["GET"])
def reservation_invoice(reservation_id: str):
    return jsonify({"invoice": get_invoice(reservation_id)})
