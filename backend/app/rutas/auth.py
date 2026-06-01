from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from app import base_datos
from app.modelos.usuario import Usuario

# Crea el blueprint de autenticacion
rutas_auth = Blueprint("auth", __name__)

@rutas_auth.route("/login", methods=["POST"])
def iniciar_sesion():
    # Recibe los datos del frontend
    datos = request.get_json()
    nombre_usuario = datos.get("nombre_usuario")
    contrasena = datos.get("contrasena")

    # Verifica que se enviaron los datos
    if not nombre_usuario or not contrasena:
        return jsonify({"error": "Debe ingresar usuario y contraseña"}), 400

    # Busca el usuario en la base de datos
    usuario = Usuario.query.filter_by(nombre_usuario=nombre_usuario).first()

    # Verifica que el usuario existe y la contraseña es correcta
    if not usuario or not usuario.verificar_password(contrasena):
        return jsonify({"error": "Credenciales incorrectas"}), 401

    # Crea el token JWT
    token = create_access_token(identity=str(usuario.id_usuario))

    # Envía el token y el rol al frontend
    return jsonify({
        "token": token,
        "rol":   usuario.rol.nombre_rol
    }), 200