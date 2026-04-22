from app import create_app

# Crear la aplicación
app = create_app()

# Arrancar el servidor
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)