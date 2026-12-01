from flask import Flask, jsonify, request, send_from_directory

from app.config import Config
from app.db import init_db
from app.errors import HotelError
from app.routes import register_blueprints


def create_app() -> Flask:
    dist_dir = Config.FRONTEND_DIST
    app = Flask(__name__, static_folder=str(dist_dir), static_url_path="")
    init_db()

    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            return ("", 204)

    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, OPTIONS"
        return response

    @app.errorhandler(HotelError)
    def handle_hotel_error(err: HotelError):
        return jsonify({"error": str(err)}), err.status_code

    register_blueprints(app)

    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path: str):
        if dist_dir.exists():
            target = dist_dir / path
            if path and target.exists() and target.is_file():
                return send_from_directory(dist_dir, path)
            return send_from_directory(dist_dir, "index.html")
        return jsonify(
            {
                "message": "Hotel Booking API is running. Build the React frontend (`npm run build` in frontend/) or run `npm run dev`."
            }
        )

    return app
