from flask import Flask, jsonify
from flask_cors import CORS
from app.extensions import db, migrate, jwt
from app.config.settings import Config


def create_app():
    app = Flask(__name__)

    # Load application configuration
    app.config.from_object(Config)
    Config.validate()

    # Enable CORS for configured frontend origins
    CORS(
        app,
        resources={r"/api/*": {"origins": Config.CORS_ORIGINS}},
        supports_credentials=False
    )

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Register database models
    from app import models

    # Register authentication routes
    from app.routes.auth_routes import auth_bp
    app.register_blueprint(auth_bp)

    # Register transfer routes
    from app.routes.transfer_routes import transfer_bp
    app.register_blueprint(transfer_bp)

    from app.routes.monitoring_routes import monitoring_bp
    app.register_blueprint(monitoring_bp)

    # Health check
    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({
            "status": "success",
            "message": "MWRS API is running"
        }), 200

    return app