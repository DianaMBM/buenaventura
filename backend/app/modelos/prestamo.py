from app import base_datos
import enum

class EstadoPrestamo(enum.Enum):
    activo   = "activo"
    devuelto = "devuelto"

class Prestamo(base_datos.Model):
    __tablename__ = "prestamos"
    
    id_prestamo = base_datos.Column(base_datos.Integer, primary_key=True)
    id_cliente  = base_datos.Column(base_datos.Integer, base_datos.ForeignKey("clientes.id_cliente"), nullable=False)
    id_libro = base_datos.Column(base_datos.Integer, base_datos.ForeignKey("libros.id_libro"), nullable=False)
    fecha_prestamo  = base_datos.Column(base_datos.Date, nullable=False)
    fecha_devolucion_esperada = base_datos.Column(base_datos.Date, nullable=False)
    fecha_devolucion_real = base_datos.Column(base_datos.Date, nullable=True)  # se llena cuando devuelven
    estado = base_datos.Column(base_datos.Enum(EstadoPrestamo), default=EstadoPrestamo.activo)

    def convertir_datos(self):
        return {
            "id_prestamo":               self.id_prestamo,
            "id_cliente":                self.id_cliente,
            "nombre_cliente":            f"{self.cliente.nombre} {self.cliente.apellido}" if self.cliente else None,
            "id_libro":                  self.id_libro,
            "titulo_libro":              self.libro.titulo if self.libro else None,
            "autor_libro":               self.libro.autor if self.libro else None,
            "isbn":                      self.libro.isbn if self.libro else None,
            "fecha_prestamo":            str(self.fecha_prestamo),
            "fecha_devolucion_esperada": str(self.fecha_devolucion_esperada),
            "fecha_devolucion_real":     str(self.fecha_devolucion_real) if self.fecha_devolucion_real else None,
            "estado":                    self.estado.value,
        }