import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Prestamos() {
  const [prestamos, setPrestamos] = useState([]);
  const [libros, setLibros] = useState([]);
  const [clientes, setClientes] = useState([]);

  const [busqueda, setBusqueda] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);

  const [nuevoPrestamo, setNuevoPrestamo] = useState({
    id_cliente: "",
    id_libro: "",
    fecha_devolucion_esperada: "",
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [p, l, c] = await Promise.all([
        api.get("/prestamos/"),
        api.get("/libros/"),
        api.get("/clientes/"),
      ]);

      setPrestamos(p.data);
      setLibros(l.data);
      setClientes(c.data);
    } catch (error) {
      console.error(error);
    }
  };

  const guardarPrestamo = async (e) => {
    e.preventDefault();

    try {
      await api.post("/prestamos/", nuevoPrestamo);

      alert("Préstamo creado correctamente");

      setNuevoPrestamo({
        id_cliente: "",
        id_libro: "",
        fecha_devolucion_esperada: "",
      });

      setMostrarModal(false);
      cargarDatos();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || "Error al crear préstamo");
    }
  };

  const devolverLibro = async (id) => {
    try {
      await api.put(`/prestamos/${id}`);
      alert("Libro devuelto correctamente");
      cargarDatos();
    } catch (error) {
      console.error(error);
      alert("Error al devolver libro");
    }
  };

  const prestamosFiltrados = prestamos.filter(
    (p) =>
      p.id_cliente?.toString().includes(busqueda) ||
      p.id_libro?.toString().includes(busqueda) ||
      p.estado?.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <Layout>
      <div className="page-header">
        <h1>Préstamos</h1>

        <button className="btn-primary" onClick={() => setMostrarModal(true)}>
          + Nuevo Préstamo
        </button>
      </div>

      <input
        className="search-input"
        placeholder="Buscar por ID cliente, libro o estado..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Libro</th>
            <th>Préstamo</th>
            <th>Devolución esperada</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {prestamosFiltrados.length > 0 ? (
            prestamosFiltrados.map((p) => (
              <tr key={p.id_prestamo}>
                <td>{p.id_cliente}</td>
                <td>{p.id_libro}</td>
                <td>{p.fecha_prestamo}</td>
                <td>{p.fecha_devolucion_esperada}</td>
                <td>{p.estado}</td>

                <td>
                  {p.estado === "activo" && (
                    <button
                      className="btn-secondary"
                      onClick={() => devolverLibro(p.id_prestamo)}
                    >
                      Devolver
                    </button>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">No hay préstamos</td>
            </tr>
          )}
        </tbody>
      </table>

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Nuevo Préstamo</h2>

            <form onSubmit={guardarPrestamo}>
              <select
                value={nuevoPrestamo.id_cliente}
                onChange={(e) =>
                  setNuevoPrestamo({
                    ...nuevoPrestamo,
                    id_cliente: e.target.value,
                  })
                }
                required
              >
                <option value="">Seleccione cliente</option>
                {clientes.map((c) => (
                  <option key={c.id_cliente} value={c.id_cliente}>
                    {c.nombre} {c.apellido}
                  </option>
                ))}
              </select>

              <select
                value={nuevoPrestamo.id_libro}
                onChange={(e) =>
                  setNuevoPrestamo({
                    ...nuevoPrestamo,
                    id_libro: e.target.value,
                  })
                }
                required
              >
                <option value="">Seleccione libro</option>
                {libros.map((l) => (
                  <option key={l.id_libro} value={l.id_libro}>
                    {l.titulo}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={nuevoPrestamo.fecha_devolucion_esperada}
                onChange={(e) =>
                  setNuevoPrestamo({
                    ...nuevoPrestamo,
                    fecha_devolucion_esperada: e.target.value,
                  })
                }
                required
              />

              <div className="modal-buttons">
                <button className="btn-primary" type="submit">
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

export default Prestamos;