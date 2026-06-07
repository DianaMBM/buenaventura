import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Reportes() {
  const [prestamos, setPrestamos] = useState([]);

  const [libros, setLibros] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [generos, setGeneros] = useState([]);

  const [filtros, setFiltros] = useState({
    isbn: "",
    titulo: "",
    nombre: "",
    genero: "",
    fecha_inicio: "",
    fecha_fin: "",
  });

  useEffect(() => {
    cargarDatosBase();
    cargarReportes();
  }, []);

  const cargarDatosBase = async () => {
    try {
      const [l, c, g] = await Promise.all([
        api.get("/libros/"),
        api.get("/clientes/"),
        api.get("/generos/"),
      ]);

      setLibros(l.data);
      setClientes(c.data);
      setGeneros(g.data);
    } catch (error) {
      console.error(error);
    }
  };

  const cargarReportes = async (params = {}) => {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await api.get(`/reportes/?${query}`);
      setPrestamos(res.data);
    } catch (error) {
      console.error("Error reportes:", error);
    }
  };

  const handleBuscar = () => {
    cargarReportes(filtros);
  };

  const limpiarFiltros = () => {
    const reset = {
      isbn: "",
      titulo: "",
      nombre: "",
      genero: "",
      fecha_inicio: "",
      fecha_fin: "",
    };

    setFiltros(reset);
    cargarReportes();
  };

  return (
    <Layout>
      <h1>Reportes de Préstamos</h1>

      {/* FILTROS */}
      <div className="filters" style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(3, 1fr)" }}>
        
        <input
          placeholder="ISBN"
          value={filtros.isbn}
          onChange={(e) =>
            setFiltros({ ...filtros, isbn: e.target.value })
          }
        />

        <input
          placeholder="Título"
          value={filtros.titulo}
          onChange={(e) =>
            setFiltros({ ...filtros, titulo: e.target.value })
          }
        />

        <input
          placeholder="Nombre cliente"
          value={filtros.nombre}
          onChange={(e) =>
            setFiltros({ ...filtros, nombre: e.target.value })
          }
        />

        <select
          value={filtros.genero}
          onChange={(e) =>
            setFiltros({ ...filtros, genero: e.target.value })
          }
        >
          <option value="">Todos los géneros</option>
          {generos.map((g) => (
            <option key={g.id_genero} value={g.nombre_genero}>
              {g.nombre_genero}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filtros.fecha_inicio}
          onChange={(e) =>
            setFiltros({ ...filtros, fecha_inicio: e.target.value })
          }
        />

        <input
          type="date"
          value={filtros.fecha_fin}
          onChange={(e) =>
            setFiltros({ ...filtros, fecha_fin: e.target.value })
          }
        />
      </div>

      {/* BOTONES */}
      <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
        <button className="btn-primary" onClick={handleBuscar}>
          Buscar
        </button>

        <button className="btn-secondary" onClick={limpiarFiltros}>
          Limpiar
        </button>
      </div>

      {/* TABLA */}
      <table style={{ marginTop: "20px" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>Libro</th>
            <th>ISBN</th>
            <th>Fecha préstamo</th>
            <th>Estado</th>
          </tr>
        </thead>

        <tbody>
          {prestamos.length > 0 ? (
            prestamos.map((p) => (
              <tr key={p.id_prestamo}>
                <td>{p.id_prestamo}</td>
                <td>{p.id_cliente}</td>
                <td>{p.id_libro}</td>
                <td>{p.isbn || "N/A"}</td>
                <td>{p.fecha_prestamo}</td>
                <td>
                  {p.estado === "activo" ? (
                    <span className="badge-activo">Activo</span>
                  ) : (
                    <span className="badge-inactivo">Devuelto</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">No hay resultados</td>
            </tr>
          )}
        </tbody>
      </table>
    </Layout>
  );
}

export default Reportes;