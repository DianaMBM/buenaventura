from flask import Blueprint, request, jsonify
from app import base_datos
from app.modelos.libro import Libro
from app.utilidades.decoradores import verificar_rol

rutas_libros = Blueprint("libros", __name__)

# Obtiene todos los libros
@rutas_libros.route("/", methods=["GET"])
@verificar_rol("Administrador", "Gestor")
def obtener_libros():
    libros = Libro.query.all()
    return jsonify([libro.convertir_datos() for libro in libros]), 200

# Obtiene un libro por id
@rutas_libros.route("/<int:id_libro>", methods=["GET"])
@verificar_rol("Administrador", "Gestor")
def obtener_libro(id_libro):
    libro = Libro.query.get(id_libro)
    if not libro:
        return jsonify({"error": "Libro no encontrado"}), 404
    return jsonify(libro.convertir_datos()), 200

# Crea un libro nuevo
@rutas_libros.route("/", methods=["POST"])
@verificar_rol("Administrador", "Gestor")
def crear_libro():
    datos = request.get_json()

    # Verifica campos obligatorios
    if not datos.get("titulo") or not datos.get("autor") or not datos.get("isbn"):
        return jsonify({"error": "Titulo, autor e ISBN son obligatorios"}), 400

    # Verifica que el ISBN no exista
    if Libro.query.filter_by(isbn=datos.get("isbn")).first():
        return jsonify({"error": "Ya existe un libro con ese ISBN"}), 400

    # Verifica que el stock no sea negativo
    if datos.get("stock", 0) < 0:
      return jsonify({"error": "El stock no puede ser negativo"}), 400

    # Crea el libro
    nuevo_libro = Libro(
        titulo = datos.get("titulo"),
        autor = datos.get("autor"),
        editorial = datos.get("editorial"),
        fecha_publicacion = datos.get("fecha_publicacion"),
        isbn = datos.get("isbn"),
        stock = datos.get("stock", 0),
        id_genero = datos.get("id_genero")
    )

    base_datos.session.add(nuevo_libro)
    base_datos.session.commit()

    return jsonify(nuevo_libro.convertir_datos()), 201

# Actualiza un libro
@rutas_libros.route("/<int:id_libro>", methods=["PUT"])
@verificar_rol("Administrador", "Gestor")
def actualizar_libro(id_libro):
    libro = Libro.query.get(id_libro)
    if not libro:
        return jsonify({"error": "Libro no encontrado"}), 404

    datos = request.get_json()

    # Verifica que el stock no sea negativo
    if datos.get("stock", 0) < 0:
        return jsonify({"error": "El stock no puede ser negativo"}), 400

    # Actualiza solo los campos que se enviaron
    libro.titulo = datos.get("titulo", libro.titulo)
    libro.autor = datos.get("autor", libro.autor)
    libro.editorial = datos.get("editorial", libro.editorial)
    libro.fecha_publicacion = datos.get("fecha_publicacion", libro.fecha_publicacion)
    libro.isbn = datos.get("isbn", libro.isbn)
    libro.stock = datos.get("stock", libro.stock)
    libro.id_genero = datos.get("id_genero", libro.id_genero)

    base_datos.session.commit()

    return jsonify(libro.convertir_datos()), 200

# Desactiva un libro - Eliminación lógica
@rutas_libros.route("/<int:id_libro>", methods=["DELETE"])
@verificar_rol("Administrador")
def desactivar_libro(id_libro):
    libro = Libro.query.get(id_libro)
    if not libro:
        return jsonify({"error": "El libro no se encontró"}), 404

    libro.activo = False
    base_datos.session.commit()

    return jsonify({"mensaje": "El libro fue desactivado correctamente"}), 200








