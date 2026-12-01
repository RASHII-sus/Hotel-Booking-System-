from flask import Blueprint, jsonify

from app.services.dashboard_service import get_dashboard_data

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api")


@dashboard_bp.route("/dashboard", methods=["GET"])
def dashboard():
    return jsonify(get_dashboard_data())
