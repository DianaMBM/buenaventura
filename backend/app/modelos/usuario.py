from app import base_datos
from werkzeug.security import generate_password_hash, check_password_hash

class TipoRol(base_datos.Model):
    __tablename__ = "tipo_roles"

    id_rol = base_datos.Column(base_datos.Integer, primary_key=True)
    nombre_rol = base_datos.Column(base_datos.String(50), nullable=False)

    # un rol puede tener muchos usuarios
    usuarios = base_datos.relationship("Usuario", backref="rol")

    def convertir_datos(self):
        return {
            "id_rol":     self.id_rol,
            "nombre_rol": self.nombre_rol
        }


class Usuario(base_datos.Model):
    __tablename__ = "usuarios"

    id_usuario = base_datos.Column(base_datos.Integer, primary_key=True)
    id_rol = base_datos.Column(base_datos.Integer, base_datos.ForeignKey("tipo_roles.id_rol"), nullable=False)
    nombre_usuario = base_datos.Column(base_datos.String(100), unique=True, nullable=False)
    contrasena_usuario = base_datos.Column(base_datos.String(255), nullable=False)
    activo = base_datos.Column(base_datos.Boolean, default=True)

    # guarda la contraseña encriptada
    def establecer_password(self, contrasena):
        self.contrasena_usuario = generate_password_hash(contrasena)

    # compara la contraseña ingresada con la encriptada
    def verificar_password(self, contrasena):
        return check_password_hash(self.contrasena_usuario, contrasena)

    def convertir_datos(self):
        return {
            "id_usuario":     self.id_usuario,
            "nombre_usuario": self.nombre_usuario,
            "rol":            self.rol.nombre_rol if self.rol else None,
            "activo":         self.activo
        }