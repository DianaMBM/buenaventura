from flask import Blueprint, request, jsonify
from app.modelos.prestamo import Prestamo
from app.modelos.libro import Libro, Genero
from app.modelos.cliente import Cliente
from app.utilidades.decoradores import verificar_rol
from datetime import datetime

rutas_reportes = Blueprint("reportes", __name__)

# Obtiene todos los prestamos con filtros opcionales
@rutas_reportes.route("/", methods=["GET"])
@verificar_rol("Administrador")
def obtener_reportes():

    # leer los filtros que manda el frontend
    isbn = request.args.get("isbn")
    titulo = request.args.get("titulo")
    nombre = request.args.get("nombre")
    genero = request.args.get("genero")
    fecha_inicio = request.args.get("fecha_inicio")
    fecha_fin = request.args.get("fecha_fin")

    # Empieza la consulta base
    consulta = Prestamo.query

    # Filtra por isbn si se envio
    if isbn:
        consulta = consulta.join(Libro).filter(Libro.isbn == isbn)

    # Filtra por titulo si se envio
    if titulo:
        consulta = consulta.join(Libro).filter(
            Libro.titulo.ilike(f"%{titulo}%")
        )

    # Filtra por nombre del cliente si se envio
    if nombre:
        consulta = consulta.join(Cliente).filter(
            Cliente.nombre.ilike(f"%{nombre}%")
        )

    # Filtra por genero si se envio
    if genero:
        consulta = consulta.join(Libro).join(Genero).filter(
            Genero.nombre_genero.ilike(f"%{genero}%")
        )

    # Filtra por fecha de inicio si se envio
    if fecha_inicio:
        fecha_inicio = datetime.strptime(fecha_inicio, "%Y-%m-%d").date()
        consulta = consulta.filter(Prestamo.fecha_prestamo >= fecha_inicio)

    # Filtra por fecha de fin si se envio
    if fecha_fin:
        fecha_fin = datetime.strptime(fecha_fin, "%Y-%m-%d").date()
        consulta = consulta.filter(Prestamo.fecha_prestamo <= fecha_fin)

    prestamos = consulta.all()

    return jsonify([prestamo.convertir_datos() for prestamo in prestamos]), 200