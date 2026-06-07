import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

const FORM_VACIO = {
  titulo: "", autor: "", editorial: "",
  fecha_publicacion: "", isbn: "", stock: 0, id_genero: "",
};

// ─── Modal ────────────────────────────────────────────────────────────────────
function ModalLibro({ libro, generos, onGuardar, onCerrar }) {
  const editando = !!libro;

  const [form, setForm] = useState(
    editando
      ? {
          titulo: libro.titulo, autor: libro.autor, editorial: libro.editorial ?? "",
          fecha_publicacion: libro.fecha_publicacion ?? "", isbn: libro.isbn,
          stock: libro.stock, id_genero: libro.id_genero ?? "",
        }
      : FORM_VACIO
  );
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  function actualizar(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function handleGuardar() {
    if (!form.titulo.trim()) { setError("El título es obligatorio."); return; }
    if (!form.autor.trim())  { setError("El autor es obligatorio."); return; }
    if (!form.isbn.trim())   { setError("El ISBN es obligatorio."); return; }
    if (form.stock < 0)      { setError("El stock no puede ser negativo."); return; }

    setCargando(true);
    setError("");

    const payload = {
      ...form,
      stock: Number(form.stock),
      id_genero: form.id_genero ? Number(form.id_genero) : null,
      fecha_publicacion: form.fecha_publicacion || null,
    };

    try {
      const res = editando
        ? await api.put(`/libros/${libro.id_libro}`, payload)
        : await api.post("/libros/", payload);
      onGuardar(res.data, editando);
    } catch (err) {
      setError(err.response?.data?.error || "Error al guardar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal modal-ancho">
        <h3 className="modal-titulo">{editando ? "Editar libro" : "Nuevo libro"}</h3>

        <div className="modal-field">
          <label className="modal-label">Título</label>
          <input className="modal-input" placeholder="Ej. Cien años de soledad" value={form.titulo} onChange={(e) => actualizar("titulo", e.target.value)} />
        </div>

        <div className="modal-grid-2">
          <div className="modal-field">
            <label className="modal-label">Autor</label>
            <input className="modal-input" placeholder="Ej. Gabriel García Márquez" value={form.autor} onChange={(e) => actualizar("autor", e.target.value)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">Editorial</label>
            <input className="modal-input" placeholder="Ej. Sudamericana" value={form.editorial} onChange={(e) => actualizar("editorial", e.target.value)} />
          </div>
        </div>

        <div className="modal-grid-2">
          <div className="modal-field">
            <label className="modal-label">ISBN</label>
            <input className="modal-input" placeholder="Ej. 978-0-06-112008-4" value={form.isbn} onChange={(e) => actualizar("isbn", e.target.value)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">Fecha de publicación</label>
            <input className="modal-input" type="date" value={form.fecha_publicacion} onChange={(e) => actualizar("fecha_publicacion", e.target.value)} />
          </div>
        </div>

        <div className="modal-grid-2">
          <div className="modal-field">
            <label className="modal-label">Género</label>
            <select className="modal-input" value={form.id_genero} onChange={(e) => actualizar("id_genero", e.target.value)}>
              <option value="">Sin género</option>
              {generos.map((g) => (
                <option key={g.id_genero} value={g.id_genero}>{g.nombre_genero}</option>
              ))}
            </select>
          </div>
          <div className="modal-field">
            <label className="modal-label">Stock</label>
            <input className="modal-input" type="number" min="0" value={form.stock} onChange={(e) => actualizar("stock", e.target.value)} />
          </div>
        </div>

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-buttons">
          <button className="btn-secondary" onClick={onCerrar} disabled={cargando}>Cancelar</button>
          <button onClick={handleGuardar} disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ mensaje, tipo }) {
  if (!mensaje) return null;
  return <div className={`toast toast-${tipo}`}>{mensaje}</div>;
}

// ─── Página principal ─────────────────────────────────────────────────────────
function Libros() {
  const [libros, setLibros] = useState([]);
  const [generos, setGeneros] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [libroEditar, setLibroEditar] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [toast, setToast] = useState({ mensaje: "", tipo: "ok" });

  useEffect(() => { cargarDatos(); }, []);

  async function cargarDatos() {
    setCargando(true);
    try {
      const [l, g] = await Promise.all([
        api.get("/libros/"),
        api.get("/generos/"),
      ]);
      setLibros(l.data);
      setGeneros(g.data);
    } catch {
      mostrarToast("Error al cargar datos", "error");
    } finally {
      setCargando(false);
    }
  }

  function mostrarToast(mensaje, tipo = "ok") {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast({ mensaje: "", tipo: "ok" }), 2800);
  }

  const librosFiltrados = libros.filter((l) =>
    (l.titulo  || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (l.autor   || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (l.isbn    || "").includes(busqueda) ||
    (l.genero  || "").toLowerCase().includes(busqueda.toLowerCase())
  );

  function handleGuardado(data, editando) {
    if (editando) {
      setLibros((prev) => prev.map((l) => l.id_libro === data.id_libro ? data : l));
      mostrarToast("Libro actualizado correctamente");
    } else {
      setLibros((prev) => [...prev, data]);
      mostrarToast("Libro creado correctamente");
    }
    setModalAbierto(false);
    setLibroEditar(null);
  }

  async function handleDesactivar(id) {
    if (!window.confirm("¿Desactivar este libro?")) return;
    try {
      await api.delete(`/libros/${id}`);
      setLibros((prev) => prev.map((l) => l.id_libro === id ? { ...l, activo: false } : l));
      mostrarToast("Libro desactivado");
    } catch {
      mostrarToast("Error al desactivar el libro", "error");
    }
  }

  function abrirEditar(libro) {
    // Busca el id_genero a partir del nombre que devuelve convertir_datos
    const generoObj = generos.find((g) => g.nombre_genero === libro.genero);
    setLibroEditar({ ...libro, id_genero: generoObj?.id_genero ?? "" });
    setModalAbierto(true);
  }

  function abrirCrear() {
    setLibroEditar(null);
    setModalAbierto(true);
  }

  return (
    <Layout>
      <div className="topbar">
        <span className="topbar-titulo">Gestión de Libros</span>
        <button onClick={abrirCrear}>+ Nuevo libro</button>
      </div>

      <input
        className="search-input"
        placeholder="Buscar por título, autor, ISBN o género..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      {cargando ? (
        <p className="tabla-cargando">Cargando libros...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Autor</th>
              <th>ISBN</th>
              <th>Género</th>
              <th>Stock</th>
              <th>Estado</th>
              <th className="th-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {librosFiltrados.length > 0 ? (
              librosFiltrados.map((l) => (
                <tr key={l.id_libro}>
                  <td>
                    <span className="libro-titulo">{l.titulo}</span>
                    {l.editorial && <span className="prestamo-autor">{l.editorial}</span>}
                  </td>
                  <td>{l.autor}</td>
                  <td><span className="reporte-isbn">{l.isbn}</span></td>
                  <td>
                    {l.genero
                      ? <span className="role-pill">{l.genero}</span>
                      : <span className="prestamo-pendiente">—</span>}
                  </td>
                  <td>
                    <span className={l.stock === 0 ? "libro-stock-cero" : "libro-stock"}>
                      {l.stock}
                    </span>
                  </td>
                  <td>
                    <span className={l.activo ? "badge-activo" : "badge-inactivo"}>
                      {l.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="td-acciones">
                    <button className="btn-tabla-editar" onClick={() => abrirEditar(l)}>✏ Editar</button>
                    {l.activo && (
                      <button className="btn-tabla-del" onClick={() => handleDesactivar(l.id_libro)}>🗑 Desactivar</button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="tabla-vacia">No se encontraron libros</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {modalAbierto && (
        <ModalLibro
          libro={libroEditar}
          generos={generos}
          onGuardar={handleGuardado}
          onCerrar={() => { setModalAbierto(false); setLibroEditar(null); }}
        />
      )}

      <Toast mensaje={toast.mensaje} tipo={toast.tipo} />
    </Layout>
  );
}

export default Libros;