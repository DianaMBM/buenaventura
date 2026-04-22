from app import db
from werkzeug.security import generate_password_hash, check_password_hash

class TipoRol(db.Model):
    __tablename__ = "tipo_roles"

    id_rol = db.Column(db.Integer, primary_key=True)
    nombre_rol = db.Column(db.String(50), nullable=False)

    # un rol puede tener muchos usuarios
    usuarios = db.relationship("Usuario", backref="rol")

    def to_dict(self):
        return {
            "id_rol":     self.id_rol,
            "nombre_rol": self.nombre_rol
        }


class Usuario(db.Model):
    __tablename__ = "usuarios"

    id_usuario = db.Column(db.Integer, primary_key=True)
    id_persona = db.Column(db.Integer, db.ForeignKey("personas.id_persona"), nullable=True)
    id_rol = db.Column(db.Integer, db.ForeignKey("tipo_roles.id_rol"), nullable=False)
    nombre_usuario = db.Column(db.String(100), unique=True, nullable=False)
    contrasena_usuario = db.Column(db.String(255), nullable=False)

    # guarda la contraseña encriptada
    def set_password(self, contrasena):
        self.contrasena_usuario = generate_password_hash(contrasena)

    # compara la contraseña ingresada con la encriptada
    def check_password(self, contrasena):
        return check_password_hash(self.contrasena_usuario, contrasena)

    def to_dict(self):
        return {
            "id_usuario":     self.id_usuario,
            "nombre_usuario": self.nombre_usuario,
            "rol":            self.rol.nombre_rol if self.rol else None
        }