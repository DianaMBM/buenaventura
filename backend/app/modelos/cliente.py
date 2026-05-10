from app import base_datos

class Cliente(base_datos.Model):
    __tablename__ = "clientes"

    id_cliente = base_datos.Column(base_datos.Integer, primary_key=True)
    nombre     = base_datos.Column(base_datos.String(100), nullable=False)
    apellido   = base_datos.Column(base_datos.String(100), nullable=False)
    telefono   = base_datos.Column(base_datos.String(20), nullable=True)
    correo     = base_datos.Column(base_datos.String(150), unique=True, nullable=False)
    dpi        = base_datos.Column(base_datos.String(20), unique=True, nullable=False)
    activo     = base_datos.Column(base_datos.Boolean, default=True)

    # un cliente puede tener varios prestamos
    prestamos = base_datos.relationship("Prestamo", backref="cliente")

    def convertir_datos(self):
        return {
            "id_cliente":self.id_cliente,
            "nombre": self.nombre,
            "apellido":self.apellido,
            "telefono":self.telefono,
            "correo":self.correo,
            "dpi": self.dpi,
            "activo":self.activo
        }