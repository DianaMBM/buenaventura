from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.modelos.usuario import Usuario

def verificar_rol(*roles_permitidos):
    def decorador(funcion):
        @wraps(funcion)
        def verificar(*args, **kwargs):
            # Verifica que el token sea válido
            verify_jwt_in_request()

            # Obtiene el id del usuario del token
            id_usuario = get_jwt_identity()

            # Busca el usuario en la base de datos
            usuario = Usuario.query.get(id_usuario)

            # verificar que el usuario existe
            if not usuario:
                return jsonify({"error": "Usuario no encontrado"}), 404

            # verificar que el rol del usuario esta permitido
            if usuario.rol.nombre_rol not in roles_permitidos:
                return jsonify({"error": "No tenes permiso para esto"}), 403

            return funcion(*args, **kwargs)
        return verificar
    return decorador