from flask import Blueprint, request, jsonify
from app import base_datos
from app.modelos.prestamo import Prestamo, EstadoPrestamo
from app.modelos.libro import Libro
from app.modelos.cliente import Cliente
from app.utilidades.decoradores import verificar_rol
from datetime import date

rutas_prestamos = Blueprint("prestamos", __name__)

# Obtiene todos los prestamos
@rutas_prestamos.route("/", methods=["GET"])
@verificar_rol("Administrador", "Gestor")
def obtener_prestamos():
    prestamos = Prestamo.query.all()
    return jsonify([prestamo.convertir_datos() for prestamo in prestamos]), 200

# Crea un prestamo nuevo
@rutas_prestamos.route("/", methods=["POST"])
@verificar_rol("Administrador", "Gestor")
def crear_prestamo():
    datos = request.get_json()

    # Verifica campos obligatorios
    if not datos.get("id_cliente") or not datos.get("id_libro") or not datos.get("fecha_devolucion_esperada"):
        return jsonify({"error": "Cliente, libro y fecha de devolucion son obligatorios"}), 400

    # Verifica que el cliente existe y esta activo
    cliente = Cliente.query.get(datos.get("id_cliente"))
    if not cliente or not cliente.activo:
        return jsonify({"error": "Cliente no encontrado"}), 404

    # Verifica que el libro existe y esta activo
    libro = Libro.query.get(datos.get("id_libro"))
    if not libro or not libro.activo:
        return jsonify({"error": "Libro no encontrado"}), 404

    # Verifica que el libro tiene stock disponible
    if libro.stock <= 0:
        return jsonify({"error": "No hay ejemplares disponibles de este libro"}), 400

    # Verifica que el libro no fue prestado a otra persona hoy
    prestamo_hoy = Prestamo.query.filter_by(
        id_libro       = datos.get("id_libro"),
        fecha_prestamo = date.today(),
        estado         = EstadoPrestamo.activo
    ).first()

    if prestamo_hoy:
        return jsonify({"error": "Este libro ya fue prestado hoy a otra persona"}), 400

    # Verifica que el cliente no tiene un prestamo activo
    prestamo_activo = Prestamo.query.filter_by(
        id_cliente = datos.get("id_cliente"),
        estado     = EstadoPrestamo.activo
    ).first()

    if prestamo_activo:
        return jsonify({"error": "El cliente ya tiene un prestamo activo"}), 400

    # Crea el prestamo
    nuevo_prestamo = Prestamo(
        id_cliente = datos.get("id_cliente"),
        id_libro = datos.get("id_libro"),
        fecha_prestamo = date.today(),
        fecha_devolucion_esperada = datos.get("fecha_devolucion_esperada"),
        estado = EstadoPrestamo.activo
    )

    # Reduce el stock del libro
    libro.stock -= 1

    base_datos.session.add(nuevo_prestamo)
    base_datos.session.commit()

    return jsonify(nuevo_prestamo.convertir_datos()), 201

# Devolución un libro
@rutas_prestamos.route("/<int:id_prestamo>", methods=["PUT"])
@verificar_rol("Administrador", "Gestor")
def devolver_libro(id_prestamo):
    prestamo = Prestamo.query.get(id_prestamo)
    if not prestamo:
        return jsonify({"error": "Prestamo no encontrado"}), 404

    # Verifica que el prestamo esta activo
    if prestamo.estado == EstadoPrestamo.devuelto:
        return jsonify({"error": "Este prestamo ya fue devuelto"}), 400

    # Marca el libro como devuelto
    prestamo.estado               = EstadoPrestamo.devuelto
    prestamo.fecha_devolucion_real = date.today()

    # Aumenra el stock del libro
    prestamo.libro.stock += 1

    base_datos.session.commit()

    return jsonify(prestamo.convertir_datos()), 201