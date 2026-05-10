#Descarga Python - esta versión es liviana
FROM python:3.12-slim

#carpeta de trabajo dentro del contenedor
WORKDIR /app  

#copia la lista de librerías
COPY requirements.txt .
 
#Instala las librerías
RUN pip install --no-cache-dir -r requirements.txt

# Copia todo el código
COPY . .

#Comando para que inicie Flask cuando Docker inicia
CMD ["python", "run.py"]