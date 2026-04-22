from app import db
import enum

class EstadoPrestamo(enum.Enum):
    activo   = "activo"
    devuelto = "devuelto"

class Prestamo(db.Model):
    __tablename__ = "prestamos"

    id_prestamo = db.Column(db.Integer, primary_key=True)
    id_persona  = db.Column(db.Integer, db.ForeignKey("personas.id_persona"), nullable=False)
    id_libro = db.Column(db.Integer, db.ForeignKey("libros.id_libro"), nullable=False)
    fecha_prestamo  = db.Column(db.Date, nullable=False)
    fecha_devolucion_esperada = db.Column(db.Date, nullable=False)
    fecha_devolucion_real = db.Column(db.Date, nullable=True)  # se llena cuando devuelven
    estado = db.Column(db.Enum(EstadoPrestamo), default=EstadoPrestamo.activo)

    def to_dict(self):
        return {
            "id_prestamo": self.id_prestamo,
            "id_persona":  self.id_persona,
            "id_libro": self.id_libro,
            "fecha_prestamo": str(self.fecha_prestamo),
            "fecha_devolucion_esperada": str(self.fecha_devolucion_esperada),
            "fecha_devolucion_real": str(self.fecha_devolucion_real) if self.fecha_devolucion_real else None,
            "estado": self.estado.value
        }