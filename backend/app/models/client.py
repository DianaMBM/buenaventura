from app import db

class Persona(db.Model):
    __tablename__ = "personas"

    id_persona = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    apellido = db.Column(db.String(100), nullable=False)
    telefono = db.Column(db.String(20))
    correo = db.Column(db.String(150), unique=True, nullable=False)
    dpi = db.Column(db.String(20), unique=True, nullable=False)

    # Una persona puede tener varios prestamos
    prestamos = db.relationship("Prestamo", backref="persona")

    def to_dict(self):
        return {
            "id_persona": self.id_persona,
            "nombre": self.nombre,
            "apellido": self.apellido,
            "telefono": self.telefono,
            "correo": self.correo,
            "dpi": self.dpi
        }