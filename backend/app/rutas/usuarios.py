
from flask import Blueprint, request, jsonify
from app import base_datos
from app.modelos.usuario import Usuario, TipoRol
from app.utilidades.decoradores import verificar_rol

rutas_usuarios = Blueprint("usuarios", __name__)

# Obtiene todos los usuarios activos
@rutas_usuarios.route("/", methods=["GET"])
@verificar_rol("Administrador")
def obtener_usuarios():
    usuarios = Usuario.query.filter_by(activo=True).all()
    return jsonify([usuario.convertir_datos() for usuario in usuarios]), 200

# Obtiene todos los roles
@rutas_usuarios.route("/roles", methods=["GET"])
@verificar_rol("Administrador")
def obtener_roles():
    roles = TipoRol.query.all()
    return jsonify([rol.convertir_datos() for rol in roles]), 200

# Crea un usuario nuevo
@rutas_usuarios.route("/", methods=["POST"])
@verificar_rol("Administrador")
def crear_usuario():
    datos = request.get_json()

    # Verifica campos obligatorios
    if not datos.get("nombre_usuario") or not datos.get("contrasena") or not datos.get("id_rol"):
        return jsonify({"error": "Nombre, contraseña y rol son obligatorios"}), 400

    # Verifica que el nombre de usuario no exista
    if Usuario.query.filter_by(nombre_usuario=datos.get("nombre_usuario")).first():
        return jsonify({"error": "Ya existe un usuario con ese nombre"}), 400

    # Verifica que el rol existe
    rol = TipoRol.query.get(datos.get("id_rol"))
    if not rol:
        return jsonify({"error": "El rol no existe"}), 404

    # Crea el usuario
    nuevo_usuario = Usuario(
        nombre_usuario = datos.get("nombre_usuario"),
        id_rol  = datos.get("id_rol")
    )

    # guardar la contraseña encriptada
    nuevo_usuario.establecer_password(datos.get("contrasena"))

    base_datos.session.add(nuevo_usuario)
    base_datos.session.commit()

    return jsonify(nuevo_usuario.convertir_datos()), 201

# Actualiza un usuario
@rutas_usuarios.route("/<int:id_usuario>", methods=["PUT"])
@verificar_rol("Administrador")
def actualizar_usuario(id_usuario):
    usuario = Usuario.query.get(id_usuario)
    if not usuario:
        return jsonify({"error": "Usuario no encontrado"}), 404

    datos = request.get_json()

    # Actualiza el nombre si se envio
    if datos.get("nombre_usuario"):
        usuario.nombre_usuario = datos.get("nombre_usuario")

    # Actualiza la contraseña si se envio
    if datos.get("contrasena"):
        usuario.establecer_password(datos.get("contrasena"))

    # Actualiza el rol si se envio
    if datos.get("id_rol"):
        usuario.id_rol = datos.get("id_rol")

    base_datos.session.commit()

    return jsonify(usuario.convertir_datos()), 200

# Desactiva un usuario (eliminacion logica)
@rutas_usuarios.route("/<int:id_usuario>", methods=["DELETE"])
@verificar_rol("Administrador")
def desactivar_usuario(id_usuario):
    usuario = Usuario.query.get(id_usuario)
    if not usuario:
        return jsonify({"error": "Usuario no encontrado"}), 404

    usuario.activo = False
    base_datos.session.commit()

    return jsonify({"mensaje": "Usuario desactivado correctamente"}), 200