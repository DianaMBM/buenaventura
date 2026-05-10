from dotenv import load_dotenv
import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flasgger import Swagger
from app.config import Configuracion

load_dotenv()

base_datos = SQLAlchemy()
migraciones = Migrate()
jwt = JWTManager()

def iniciar_app():
    # Crear la aplicacion flask
    app = Flask(__name__)

    # Carga configuracion desde config.py
    app.config.from_object(Configuracion)

    # Conecta las extensiones a la app
    base_datos.init_app(app)
    migraciones.init_app(app, base_datos)
    jwt.init_app(app)
    CORS(app)
    Swagger(app)

    # registrar todas las rutas
    from app.rutas.auth import rutas_auth
    from app.rutas.libros import rutas_libros
    from app.rutas.clientes import rutas_clientes
    from app.rutas.prestamos import rutas_prestamos
    from app.rutas.reportes import rutas_reportes
    from app.rutas.usuarios import rutas_usuarios
    from app.rutas.generos import rutas_generos

    app.register_blueprint(rutas_auth,      url_prefix="/api/auth")
    app.register_blueprint(rutas_libros,    url_prefix="/api/libros")
    app.register_blueprint(rutas_clientes,  url_prefix="/api/clientes")
    app.register_blueprint(rutas_prestamos, url_prefix="/api/prestamos")
    app.register_blueprint(rutas_reportes,  url_prefix="/api/reportes")
    app.register_blueprint(rutas_usuarios,  url_prefix="/api/usuarios")
    app.register_blueprint(rutas_generos,   url_prefix="/api/generos")

    return app