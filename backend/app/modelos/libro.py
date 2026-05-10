from app import base_datos

class Genero(base_datos.Model):
    __tablename__ = "generos"

    id_genero = base_datos.Column(base_datos.Integer, primary_key=True)
    nombre_genero = base_datos.Column(base_datos.String(100), nullable=False, unique=True)
    activo = base_datos.Column(base_datos.Boolean, default=True)

    # un genero puede tener muchos libros
    libros = base_datos.relationship("Libro", backref="genero")

    def convertir_datos(self):
        return {
            "id_genero": self.id_genero,
            "nombre_genero": self.nombre_genero,
            "activo": self.activo
        }


class Libro(base_datos.Model):
    __tablename__ = "libros"

    id_libro = base_datos.Column(base_datos.Integer, primary_key=True)
    titulo = base_datos.Column(base_datos.String(200), nullable=False)
    autor = base_datos.Column(base_datos.String(150), nullable=False)
    editorial = base_datos.Column(base_datos.String(150), nullable=True)
    fecha_publicacion = base_datos.Column(base_datos.Date, nullable=True)
    isbn = base_datos.Column(base_datos.String(20), unique=True, nullable=False)
    stock = base_datos.Column(base_datos.Integer, nullable=False, default=0)
    id_genero = base_datos.Column(base_datos.Integer, base_datos.ForeignKey("generos.id_genero"), nullable=True)
    activo = base_datos.Column(base_datos.Boolean, default=True)

    # un libro puede tener muchos prestamos
    prestamos = base_datos.relationship("Prestamo", backref="libro")

    def convertir_datos(self):
        return {
            "id_libro": self.id_libro,
            "titulo": self.titulo,
            "autor": self.autor,
            "editorial": self.editorial,
            "fecha_publicacion": str(self.fecha_publicacion) if self.fecha_publicacion else None,
            "isbn": self.isbn,
            "stock": self.stock,
            "genero": self.genero.nombre_genero if self.genero else None,
            "activo": self.activo
        }