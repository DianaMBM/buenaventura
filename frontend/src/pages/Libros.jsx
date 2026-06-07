import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Libros() {
  const [libros, setLibros] = useState([]);
  const [generos, setGeneros] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);

  const [nuevoLibro, setNuevoLibro] = useState({
    titulo: "",
    autor: "",
    editorial: "",
    fecha_publicacion: "",
    isbn: "",
    stock: 0,
    id_genero: "",
  });

  useEffect(() => {
    cargarLibros();
    cargarGeneros();
  }, []);

  const cargarLibros = async () => {
    try {
      const respuesta = await api.get("/libros/");
      setLibros(respuesta.data);
    } catch (error) {
      console.error("Error cargando libros:", error);
    }
  };

  const cargarGeneros = async () => {
    try {
      const respuesta = await api.get("/generos/");
      setGeneros(respuesta.data);
    } catch (error) {
      console.error("Error cargando géneros:", error);
    }
  };

  const guardarLibro = async (e) => {
    e.preventDefault();

    try {
      await api.post("/libros/", {
        ...nuevoLibro,
        id_genero: nuevoLibro.id_genero
          ? Number(nuevoLibro.id_genero)
          : null,
      });

      alert("Libro creado correctamente");

      setMostrarModal(false);

      setNuevoLibro({
        titulo: "",
        autor: "",
        editorial: "",
        fecha_publicacion: "",
        isbn: "",
        stock: 0,
        id_genero: "",
      });

      cargarLibros();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.error ||
          "Ocurrió un error al guardar el libro"
      );
    }
  };

  const librosFiltrados = libros.filter(
    (libro) =>
      libro.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      libro.autor?.toLowerCase().includes(busqueda.toLowerCase()) ||
      libro.isbn?.includes(busqueda)
  );

  return (
    <Layout>
      <div className="page-header">
        <h1>Gestión de Libros</h1>

        <button
          className="btn-primary"
          onClick={() => setMostrarModal(true)}
        >
          + Nuevo Libro
        </button>
      </div>

      <input
        type="text"
        className="search-input"
        placeholder="Buscar por título, autor o ISBN..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>Título</th>
            <th>Autor</th>
            <th>Editorial</th>
            <th>ISBN</th>
            <th>Género</th>
            <th>Stock</th>
            <th>Estado</th>
          </tr>
        </thead>

        <tbody>
          {librosFiltrados.length > 0 ? (
            librosFiltrados.map((libro) => (
              <tr key={libro.id_libro}>
                <td>{libro.titulo}</td>
                <td>{libro.autor}</td>
                <td>{libro.editorial}</td>
                <td>{libro.isbn}</td>
                <td>{libro.genero || "Sin género"}</td>
                <td>{libro.stock}</td>
                <td>
                  {libro.activo ? (
                    <span className="badge-activo">Activo</span>
                  ) : (
                    <span className="badge-inactivo">Inactivo</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7">No se encontraron libros</td>
            </tr>
          )}
        </tbody>
      </table>

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Nuevo Libro</h2>

            <form onSubmit={guardarLibro}>
              <input
                type="text"
                placeholder="Título"
                value={nuevoLibro.titulo}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    titulo: e.target.value,
                  })
                }
                required
              />

              <input
                type="text"
                placeholder="Autor"
                value={nuevoLibro.autor}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    autor: e.target.value,
                  })
                }
                required
              />

              <input
                type="text"
                placeholder="Editorial"
                value={nuevoLibro.editorial}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    editorial: e.target.value,
                  })
                }
              />

              <input
                type="date"
                value={nuevoLibro.fecha_publicacion}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    fecha_publicacion: e.target.value,
                  })
                }
              />

              <input
                type="text"
                placeholder="ISBN"
                value={nuevoLibro.isbn}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    isbn: e.target.value,
                  })
                }
                required
              />

              <input
                type="number"
                placeholder="Stock"
                min="0"
                value={nuevoLibro.stock}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    stock: Number(e.target.value),
                  })
                }
              />

              <select
                value={nuevoLibro.id_genero}
                onChange={(e) =>
                  setNuevoLibro({
                    ...nuevoLibro,
                    id_genero: e.target.value,
                  })
                }
              >
                <option value="">Seleccione un género</option>

                {generos.map((genero) => (
                  <option
                    key={genero.id_genero}
                    value={genero.id_genero}
                  >
                    {genero.nombre_genero}
                  </option>
                ))}
              </select>

              <div className="modal-buttons">
                <button type="submit" className="btn-primary">
                  Guardar
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Libros;