from flask import Blueprint, request, jsonify
from app import base_datos
from app.modelos.libro import Genero
from app.utilidades.decoradores import verificar_rol

rutas_generos = Blueprint("generos", __name__)

@rutas_generos.route("/", methods=["GET"])
@verificar_rol("Administrador", "Gestor")
def obtener_generos():
    generos = Genero.query.filter_by(activo=True).all()
    return jsonify([genero.convertir_datos() for genero in generos]), 200

# Crea un genero nuevo
@rutas_generos.route("/", methods=["POST"])
@verificar_rol("Administrador")
def crear_genero():
    datos = request.get_json()

    # Verifica campo obligatorio
    if not datos.get("nombre_genero"):
        return jsonify({"error": "El nombre del genero es obligatorio"}), 400

    # Verifica que no exista todavía
    if Genero.query.filter_by(nombre_genero=datos.get("nombre_genero")).first():
        return jsonify({"error": "Ya existe ese genero"}), 400

    # Crea el genero
    nuevo_genero = Genero(
        nombre_genero = datos.get("nombre_genero")
    )

    base_datos.session.add(nuevo_genero)
    base_datos.session.commit()

    return jsonify(nuevo_genero.convertir_datos()), 201

# Desactiva un genero - Eliminación Lógica
@rutas_generos.route("/<int:id_genero>", methods=["DELETE"])
@verificar_rol("Administrador")
def desactivar_genero(id_genero):
    genero = Genero.query.get(id_genero)
    if not genero:
        return jsonify({"error": "No se encontró el genero"}), 404

    genero.activo = False
    base_datos.session.commit()

    return jsonify({"mensaje": "El genero fue deactivado correctamente"}), 200








