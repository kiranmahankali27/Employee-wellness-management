import os
from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy


db = SQLAlchemy()


def _load_env_file(path: str) -> None:
    if not os.path.exists(path):
        return

    with open(path, 'r', encoding='utf-8') as file:
        for raw_line in file:
            line = raw_line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, value = line.split('=', 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


def create_app() -> Flask:
    backend_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    # Only load real local env values. Keep .env.example as documentation.
    _load_env_file(os.path.join(backend_root, '.env'))

    app = Flask(__name__)

    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
        'DATABASE_URL',
        'sqlite:///wellness.db'
    )
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'wellness-dev-secret')

    CORS(app)
    db.init_app(app)

    from .routes import api_bp
    from .seed import seed_data

    app.register_blueprint(api_bp, url_prefix='/api')

    with app.app_context():
        db.create_all()
        seed_data()

    return app
