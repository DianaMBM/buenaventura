from app import db

class Libro(db.Model):
    __tablename__ = "libros" 

    # Columnas
    id_libro = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)  
    autor = db.Column(db.String(150), nullable=False)   
    editorial = db.Column(db.String(150), nullable=True)
    fecha_publicacion = db.Column(db.Date, nullable=True)
    isbn = db.Column(db.String(20), unique=True, nullable=False) 
    stock  = db.Column(db.Integer, nullable=False, default=0)

    # Un libro puede tener muchos préstamos
    prestamos = db.relationship("Prestamo", backref="libro")

    # Convertir a diccionario para enviar como JSON al frontend
    def to_dict(self):
        return {
            "id_libro":self.id_libro,
            "titulo":self.titulo,
            "autor":self.autor,
            "editorial":self.editorial,
            "fecha_publicacion": str(self.fecha_publicacion) if self.fecha_publicacion else None,
            "isbn":self.isbn,
            "stock":self.stock
        }