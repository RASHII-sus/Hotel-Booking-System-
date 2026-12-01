from flask import Blueprint, jsonify, request

from app.services.customer_service import create_customer, list_customers, update_customer

customers_bp = Blueprint("customers", __name__, url_prefix="/api/customers")


@customers_bp.route("", methods=["GET", "POST"])
def customers():
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
        return (
            jsonify(
                {"customer": create_customer(payload.get("name", ""), payload.get("contactDetails", ""))}
            ),
            201,
        )
    search = request.args.get("search", "")
    return jsonify({"customers": list_customers(search)})


@customers_bp.route("/<int:customer_id>", methods=["PATCH"])
def patch_customer(customer_id: int):
    payload = request.get_json(silent=True) or {}
    return jsonify(
        {
            "customer": update_customer(
                customer_id,
                payload.get("contactDetails", ""),
                payload.get("name"),
            )
        }
    )
