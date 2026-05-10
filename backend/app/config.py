import os #Permite interactuar con el sistema operativo. Actua como puente entre el código y el sistema

class Configuracion:
    SQLALCHEMY_DATABASE_URI = os.getenv("URL_BD") # Es la dirección de la base de datos
    SQLALCHEMY_TRACK_MODIFICATIONS = False #Desactiva la alerta de SSQLAlchemy
    JWT_SECRET_KEY =os.getenv("JWT_KEY") #Clave privada para firmar los tokens del login 