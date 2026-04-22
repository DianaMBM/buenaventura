from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from app.config import Config
from app.models.book import Libro
from app.models.client import Persona
from app.models.user import Usuario, TipoRol
from app.models.loan import Prestamo

# Estas variables se usan en todos los modelos
db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()

def create_app():
    # Crear la aplicación Flask
    app = Flask(__name__)

    # Cargar configuración
    app.config.from_object(Config)

    # Conectar las extensiones a la app
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    CORS(app)  # Permite que React le hable a Flask

    # Registrar rutas 
    from app.routes.auth import auth_bp
    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    return app