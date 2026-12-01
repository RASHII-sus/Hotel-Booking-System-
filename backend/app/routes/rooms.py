from flask import Blueprint, jsonify, request

from app.services.room_service import add_room, list_room_summaries, list_rooms, update_room

rooms_bp = Blueprint("rooms", __name__, url_prefix="/api/rooms")


@rooms_bp.route("", methods=["GET", "POST"])
def rooms():
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
        return jsonify({"room": add_room(payload)}), 201
    room_type = request.args.get("roomType")
    available_only = request.args.get("availableOnly", "false").lower() == "true"
    return jsonify({"rooms": list_rooms(room_type, available_only), "summaries": list_room_summaries()})


@rooms_bp.route("/<room_number>", methods=["PATCH"])
def patch_room(room_number: str):
    payload = request.get_json(silent=True) or {}
    return jsonify({"room": update_room(room_number, payload)})
