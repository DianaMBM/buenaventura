import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Reportes() {
  const [prestamos, setPrestamos] = useState([]);
  const [generos, setGeneros] = useState([]);
  const [cargando, setCargando] = useState(true);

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
      const g = await api.get("/generos/");
      setGeneros(g.data);
    } catch (error) {
      console.error(error);
    }
  };

  const cargarReportes = async (params = {}) => {
    setCargando(true);
    try {
      const query = new URLSearchParams(params).toString();
      const res = await api.get(`/reportes/?${query}`);
      setPrestamos(res.data);
    } catch (error) {
      console.error("Error reportes:", error);
    } finally {
      setCargando(false);
    }
  };

  const handleBuscar = () => cargarReportes(filtros);

  const limpiarFiltros = () => {
    const reset = { isbn: "", titulo: "", nombre: "", genero: "", fecha_inicio: "", fecha_fin: "" };
    setFiltros(reset);
    cargarReportes();
  };

  const hayFiltros = Object.values(filtros).some((v) => v !== "");

  return (
    <Layout>
      <div className="topbar">
        <span className="topbar-titulo">Reportes de Préstamos</span>
        <span className="reporte-contador">{prestamos.length} resultado{prestamos.length !== 1 ? "s" : ""}</span>
      </div>

      {/* FILTROS */}
      <div className="reporte-filtros-card">
        <p className="reporte-filtros-titulo">Filtros de búsqueda</p>
        <div className="reporte-filtros-grid">
          <div className="reporte-filtro-field">
            <label className="modal-label">ISBN</label>
            <input
              className="modal-input"
              placeholder="Ej. 978-3-16..."
              value={filtros.isbn}
              onChange={(e) => setFiltros({ ...filtros, isbn: e.target.value })}
            />
          </div>

          <div className="reporte-filtro-field">
            <label className="modal-label">Título del libro</label>
            <input
              className="modal-input"
              placeholder="Buscar por título..."
              value={filtros.titulo}
              onChange={(e) => setFiltros({ ...filtros, titulo: e.target.value })}
            />
          </div>

          <div className="reporte-filtro-field">
            <label className="modal-label">Nombre del cliente</label>
            <input
              className="modal-input"
              placeholder="Buscar por cliente..."
              value={filtros.nombre}
              onChange={(e) => setFiltros({ ...filtros, nombre: e.target.value })}
            />
          </div>

          <div className="reporte-filtro-field">
            <label className="modal-label">Género</label>
            <select
              className="modal-input"
              value={filtros.genero}
              onChange={(e) => setFiltros({ ...filtros, genero: e.target.value })}
            >
              <option value="">Todos los géneros</option>
              {generos.map((g) => (
                <option key={g.id_genero} value={g.nombre_genero}>{g.nombre_genero}</option>
              ))}
            </select>
          </div>

          <div className="reporte-filtro-field">
            <label className="modal-label">Fecha inicio</label>
            <input
              className="modal-input"
              type="date"
              value={filtros.fecha_inicio}
              onChange={(e) => setFiltros({ ...filtros, fecha_inicio: e.target.value })}
            />
          </div>

          <div className="reporte-filtro-field">
            <label className="modal-label">Fecha fin</label>
            <input
              className="modal-input"
              type="date"
              value={filtros.fecha_fin}
              onChange={(e) => setFiltros({ ...filtros, fecha_fin: e.target.value })}
            />
          </div>
        </div>

        <div className="reporte-filtros-acciones">
          <button onClick={handleBuscar}>Buscar</button>
          {hayFiltros && (
            <button className="btn-secondary" onClick={limpiarFiltros}>✕ Limpiar filtros</button>
          )}
        </div>
      </div>

      {/* TABLA */}
      {cargando ? (
        <p className="tabla-cargando">Cargando reportes...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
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
                  <td className="reporte-id">#{p.id_prestamo}</td>
                  <td>{p.id_cliente}</td>
                  <td>{p.id_libro}</td>
                  <td><span className="reporte-isbn">{p.isbn || "N/A"}</span></td>
                  <td>{p.fecha_prestamo}</td>
                  <td>
                    <span className={p.estado === "activo" ? "badge-activo" : "badge-inactivo"}>
                      {p.estado === "activo" ? "Activo" : "Devuelto"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="tabla-vacia">No hay resultados para los filtros aplicados</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </Layout>
  );
}

export default Reportes;