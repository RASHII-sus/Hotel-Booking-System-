from app.routes.customers import customers_bp
from app.routes.dashboard import dashboard_bp
from app.routes.health import health_bp
from app.routes.reservations import reservations_bp
from app.routes.rooms import rooms_bp
from app.routes.tickets import tickets_bp


def register_blueprints(app) -> None:
    for bp in (health_bp, dashboard_bp, rooms_bp, reservations_bp, customers_bp, tickets_bp):
        app.register_blueprint(bp)
