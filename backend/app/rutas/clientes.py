from flask import Blueprint, request, jsonify
from app import base_datos
from app.modelos.cliente import Cliente
from app.utilidades.decoradores import verificar_rol

rutas_clientes = Blueprint("clientes", __name__)

# Obtiene todos los clientes activos
@rutas_clientes.route("/", methods=["GET"])
@verificar_rol("Administrador", "Gestor")
def obtener_clientes():
    clientes = Cliente.query.filter_by(activo=True).all()
    return jsonify([cliente.convertir_datos() for cliente in clientes]), 200

# Obtiene un cliente por id
@rutas_clientes.route("/<int:id_cliente>", methods=["GET"])
@verificar_rol("Administrador", "Gestor")
def obtener_cliente(id_cliente):
    cliente = Cliente.query.get(id_cliente)
    if not cliente:
        return jsonify({"error": "Cliente no encontrado"}), 404
    return jsonify(cliente.convertir_datos()), 200

# Crea un cliente nuevo
@rutas_clientes.route("/", methods=["POST"])
@verificar_rol("Administrador", "Gestor")
def crear_cliente():
    datos = request.get_json()

    # Verifica campos obligatorios
    if not datos.get("nombre") or not datos.get("dpi"):
        return jsonify({"error": "Nombre y DPI son obligatorios"}), 400

    # Verifica que el DPI no exista
    if Cliente.query.filter_by(dpi=datos.get("dpi")).first():
        return jsonify({"error": "Ya existe un cliente con ese DPI"}), 400

    # Verifica que el correo no exista
    if Cliente.query.filter_by(correo=datos.get("correo")).first():
        return jsonify({"error": "Ya existe un cliente con ese correo"}), 400

    # Crea el cliente
    nuevo_cliente = Cliente(
        nombre = datos.get("nombre"),
        apellido = datos.get("apellido"),
        telefono = datos.get("telefono"),
        correo= datos.get("correo"),
        dpi = datos.get("dpi")
    )

    base_datos.session.add(nuevo_cliente)
    base_datos.session.commit()

    return jsonify(nuevo_cliente.convertir_datos()), 201

# Actualiza un cliente
@rutas_clientes.route("/<int:id_cliente>", methods=["PUT"])
@verificar_rol("Administrador", "Gestor")
def actualizar_cliente(id_cliente):
    cliente = Cliente.query.get(id_cliente)
    if not cliente:
        return jsonify({"error": "Cliente no encontrado"}), 404

    datos = request.get_json()

    # Actualiza únicamente los campos que se enviaron
    cliente.nombre = datos.get("nombre", cliente.nombre)
    cliente.apellido = datos.get("apellido", cliente.apellido)
    cliente.telefono = datos.get("telefono", cliente.telefono)
    cliente.correo = datos.get("correo", cliente.correo)
    cliente.dpi = datos.get("dpi", cliente.dpi)

    base_datos.session.commit()

    return jsonify(cliente.convertir_datos()), 200

# Desactiva un cliente - Eliminación lógica
@rutas_clientes.route("/<int:id_cliente>", methods=["DELETE"])
@verificar_rol("Administrador")
def desactivar_cliente(id_cliente):
    cliente = Cliente.query.get(id_cliente)
    if not cliente:
        return jsonify({"error": "Cliente no encontrado"}), 404

    cliente.activo = False
    base_datos.session.commit()

    return jsonify({"mensaje": "Cliente desactivado correctamente"}), 200