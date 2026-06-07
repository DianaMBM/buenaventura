import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Prestamos() {
  const [prestamos, setPrestamos] = useState([]);
  const [libros, setLibros] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ mensaje: "", tipo: "ok" });

  const [nuevoPrestamo, setNuevoPrestamo] = useState({
    id_cliente: "",
    id_libro: "",
    fecha_devolucion_esperada: "",
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setCargando(true);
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
      mostrarToast("Error al cargar datos", "error");
    } finally {
      setCargando(false);
    }
  };

  function mostrarToast(mensaje, tipo = "ok") {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast({ mensaje: "", tipo: "ok" }), 2800);
  }

  const guardarPrestamo = async () => {
    setError("");
    if (!nuevoPrestamo.id_cliente) { setError("Selecciona un cliente."); return; }
    if (!nuevoPrestamo.id_libro)   { setError("Selecciona un libro."); return; }
    if (!nuevoPrestamo.fecha_devolucion_esperada) { setError("Ingresa la fecha de devolución."); return; }

    try {
      await api.post("/prestamos/", nuevoPrestamo);
      setNuevoPrestamo({ id_cliente: "", id_libro: "", fecha_devolucion_esperada: "" });
      setMostrarModal(false);
      mostrarToast("Préstamo creado correctamente");
      cargarDatos();
    } catch (err) {
      setError(err.response?.data?.error || "Error al crear préstamo");
    }
  };

  const devolverLibro = async (id) => {
    if (!window.confirm("¿Confirmar devolución del libro?")) return;
    try {
      await api.put(`/prestamos/${id}`);
      mostrarToast("Libro devuelto correctamente");
      cargarDatos();
    } catch (err) {
      mostrarToast(err.response?.data?.error || "Error al devolver libro", "error");
    }
  };

  const prestamosFiltrados = prestamos.filter((p) =>
    (p.nombre_cliente || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.titulo_libro   || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.estado         || "").toLowerCase().includes(busqueda.toLowerCase())
  );

  const activos   = prestamos.filter((p) => p.estado === "activo").length;
  const devueltos = prestamos.filter((p) => p.estado === "devuelto").length;

  return (
    <Layout>
      <div className="topbar">
        <span className="topbar-titulo">Préstamos</span>
        <button onClick={() => { setError(""); setMostrarModal(true); }}>
          + Nuevo préstamo
        </button>
      </div>

      <div className="prestamo-metricas">
        <div className="prestamo-metrica">
          <span className="prestamo-metrica-num">{prestamos.length}</span>
          <span className="prestamo-metrica-label">Total</span>
        </div>
        <div className="prestamo-metrica">
          <span className="prestamo-metrica-num prestamo-num-activo">{activos}</span>
          <span className="prestamo-metrica-label">Activos</span>
        </div>
        <div className="prestamo-metrica">
          <span className="prestamo-metrica-num prestamo-num-devuelto">{devueltos}</span>
          <span className="prestamo-metrica-label">Devueltos</span>
        </div>
      </div>

      <input
        className="search-input"
        placeholder="Buscar por cliente, libro o estado..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      {cargando ? (
        <p className="tabla-cargando">Cargando préstamos...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Cliente</th>
              <th>Libro</th>
              <th>Fecha préstamo</th>
              <th>Devolución esperada</th>
              <th>Devolución real</th>
              <th>Estado</th>
              <th className="th-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {prestamosFiltrados.length > 0 ? (
              prestamosFiltrados.map((p) => (
                <tr key={p.id_prestamo}>
                  <td className="reporte-id">#{p.id_prestamo}</td>
                  <td>{p.nombre_cliente || p.id_cliente}</td>
                  <td>
                    <span className="prestamo-titulo-libro">{p.titulo_libro || p.id_libro}</span>
                    {p.autor_libro && <span className="prestamo-autor">{p.autor_libro}</span>}
                  </td>
                  <td>{p.fecha_prestamo}</td>
                  <td>{p.fecha_devolucion_esperada}</td>
                  <td>{p.fecha_devolucion_real || <span className="prestamo-pendiente">—</span>}</td>
                  <td>
                    <span className={p.estado === "activo" ? "badge-activo" : "badge-inactivo"}>
                      {p.estado === "activo" ? "Activo" : "Devuelto"}
                    </span>
                  </td>
                  <td className="td-acciones">
                    {p.estado === "activo" && (
                      <button className="btn-tabla-editar" onClick={() => devolverLibro(p.id_prestamo)}>
                        ↩ Devolver
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="tabla-vacia">No hay préstamos</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {mostrarModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setMostrarModal(false)}>
          <div className="modal">
            <h3 className="modal-titulo">Nuevo préstamo</h3>

            <div className="modal-field">
              <label className="modal-label">Cliente</label>
              <select
                className="modal-input"
                value={nuevoPrestamo.id_cliente}
                onChange={(e) => setNuevoPrestamo({ ...nuevoPrestamo, id_cliente: e.target.value })}
              >
                <option value="">Seleccione un cliente</option>
                {clientes.filter((c) => c.activo).map((c) => (
                  <option key={c.id_cliente} value={c.id_cliente}>
                    {c.nombre} {c.apellido}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label className="modal-label">Libro</label>
              <select
                className="modal-input"
                value={nuevoPrestamo.id_libro}
                onChange={(e) => setNuevoPrestamo({ ...nuevoPrestamo, id_libro: e.target.value })}
              >
                <option value="">Seleccione un libro</option>
                {libros.filter((l) => l.activo && l.stock > 0).map((l) => (
                  <option key={l.id_libro} value={l.id_libro}>
                    {l.titulo} — {l.autor} ({l.stock} disp.)
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label className="modal-label">Fecha de devolución esperada</label>
              <input
                className="modal-input"
                type="date"
                value={nuevoPrestamo.fecha_devolucion_esperada}
                onChange={(e) => setNuevoPrestamo({ ...nuevoPrestamo, fecha_devolucion_esperada: e.target.value })}
              />
            </div>

            {error && <p className="modal-error">{error}</p>}

            <div className="modal-buttons">
              <button className="btn-secondary" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
              <button onClick={guardarPrestamo}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.mensaje && (
        <div className={`toast toast-${toast.tipo}`}>{toast.mensaje}</div>
      )}
    </Layout>
  );
}

export default Prestamos;