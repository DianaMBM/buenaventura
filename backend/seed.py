from app import iniciar_app, base_datos
from app.modelos.usuario import Usuario, TipoRol

app = iniciar_app()

with app.app_context():

    # Crea las tablas si no existen
    base_datos.create_all()

    # Crea roles si no existen
    if not TipoRol.query.first():
        rol_admin  = TipoRol(nombre_rol="Administrador")
        rol_gestor = TipoRol(nombre_rol="Gestor")

        base_datos.session.add(rol_admin)
        base_datos.session.add(rol_gestor)
        base_datos.session.commit()

        print("Roles creados correctamente")

    # Crea usuario administrador si no existe
    if not Usuario.query.filter_by(nombre_usuario="admin").first():
        rol_admin = TipoRol.query.filter_by(nombre_rol="Administrador").first()

        admin = Usuario(
            nombre_usuario = "admin",
            id_rol         = rol_admin.id_rol
        )
        admin.establecer_password("Fell23guest!")

        base_datos.session.add(admin)
        base_datos.session.commit()

        print("Se ha creado el usuario administrador correctamente.")
        print("Usuario: admin")
        print("Contraseña: Fell23guest!")

    # Crea usuario gestor si no existe
    if not Usuario.query.filter_by(nombre_usuario="gestor").first():
        rol_gestor = TipoRol.query.filter_by(nombre_rol="Gestor").first()

        gestor = Usuario(
            nombre_usuario = "gestor",
            id_rol         = rol_gestor.id_rol
        )
        gestor.establecer_password("Festrest!234")

        base_datos.session.add(gestor)
        base_datos.session.commit()

        print("Se ha creado el usuario gestor correctamente")
        print("Usuario: gestor")
        print("Contraseña: Festrest!234")

    print("Seed completado")