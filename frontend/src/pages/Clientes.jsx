import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function iniciales(nombre, apellido) {
  return `${nombre?.[0] ?? ""}${apellido?.[0] ?? ""}`.toUpperCase();
}

const FORM_VACIO = { nombre: "", apellido: "", telefono: "", correo: "", dpi: "" };

function ModalCliente({ cliente, onGuardar, onCerrar }) {
  const editando = !!cliente;

  const [form, setForm] = useState(
    editando
      ? { nombre: cliente.nombre, apellido: cliente.apellido, telefono: cliente.telefono, correo: cliente.correo, dpi: cliente.dpi }
      : FORM_VACIO
  );
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  function actualizar(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function handleGuardar() {
    if (!form.nombre.trim()) { setError("El nombre es obligatorio."); return; }
    if (!form.dpi.trim())    { setError("El DPI es obligatorio."); return; }

    setCargando(true);
    setError("");

    try {
      const res = editando
        ? await api.put(`/clientes/${cliente.id_cliente}`, form)
        : await api.post("/clientes/", form);
      onGuardar(res.data, editando);
    } catch (err) {
      setError(err.response?.data?.error || "Error al guardar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal">
        <h3 className="modal-titulo">{editando ? "Editar cliente" : "Nuevo cliente"}</h3>

        <div className="modal-grid-2">
          <div className="modal-field">
            <label className="modal-label">Nombre</label>
            <input className="modal-input" placeholder="Ej. María" value={form.nombre} onChange={(e) => actualizar("nombre", e.target.value)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">Apellido</label>
            <input className="modal-input" placeholder="Ej. García" value={form.apellido} onChange={(e) => actualizar("apellido", e.target.value)} />
          </div>
        </div>

        <div className="modal-field">
          <label className="modal-label">Correo electrónico</label>
          <input className="modal-input" type="email" placeholder="correo@ejemplo.com" value={form.correo} onChange={(e) => actualizar("correo", e.target.value)} />
        </div>

        <div className="modal-grid-2">
          <div className="modal-field">
            <label className="modal-label">Teléfono</label>
            <input className="modal-input" placeholder="Ej. 5555-1234" value={form.telefono} onChange={(e) => actualizar("telefono", e.target.value)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">DPI</label>
            <input className="modal-input" placeholder="Ej. 1234567890101" value={form.dpi} onChange={(e) => actualizar("dpi", e.target.value)} />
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

function Toast({ mensaje, tipo }) {
  if (!mensaje) return null;
  return <div className={`toast toast-${tipo}`}>{mensaje}</div>;
}

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditar, setClienteEditar] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [toast, setToast] = useState({ mensaje: "", tipo: "ok" });

  useEffect(() => { cargarClientes(); }, []);

  async function cargarClientes() {
    setCargando(true);
    try {
      const res = await api.get("/clientes/");
      setClientes(res.data);
    } catch {
      mostrarToast("Error al cargar clientes", "error");
    } finally {
      setCargando(false);
    }
  }

  function mostrarToast(mensaje, tipo = "ok") {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast({ mensaje: "", tipo: "ok" }), 2800);
  }

  const clientesFiltrados = clientes.filter((c) =>
    (c.nombre   || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (c.apellido || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (c.correo   || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (c.dpi      || "").includes(busqueda)
  );

  function handleGuardado(data, editando) {
    if (editando) {
      setClientes((prev) => prev.map((c) => c.id_cliente === data.id_cliente ? data : c));
      mostrarToast("Cliente actualizado correctamente");
    } else {
      setClientes((prev) => [...prev, data]);
      mostrarToast("Cliente creado correctamente");
    }
    setModalAbierto(false);
    setClienteEditar(null);
  }

  async function handleDesactivar(id) {
    if (!window.confirm("¿Desactivar este cliente?")) return;
    try {
      await api.delete(`/clientes/${id}`);
      setClientes((prev) => prev.map((c) => c.id_cliente === id ? { ...c, activo: false } : c));
      mostrarToast("Cliente desactivado");
    } catch {
      mostrarToast("Error al desactivar el cliente", "error");
    }
  }

  function abrirEditar(cliente) {
    setClienteEditar(cliente);
    setModalAbierto(true);
  }

  function abrirCrear() {
    setClienteEditar(null);
    setModalAbierto(true);
  }

  return (
    <Layout>
      <div className="topbar">
        <span className="topbar-titulo">Gestión de Clientes</span>
        <button onClick={abrirCrear}>+ Nuevo cliente</button>
      </div>

      <input
        className="search-input"
        placeholder="Buscar por nombre, correo o DPI..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      {cargando ? (
        <p className="tabla-cargando">Cargando clientes...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>DPI</th>
              <th>Estado</th>
              <th className="th-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clientesFiltrados.length > 0 ? (
              clientesFiltrados.map((c) => (
                <tr key={c.id_cliente}>
                  <td>
                    <span className="avatar">{iniciales(c.nombre, c.apellido)}</span>
                    {c.nombre} {c.apellido}
                  </td>
                  <td>{c.correo}</td>
                  <td>{c.telefono || <span className="prestamo-pendiente">—</span>}</td>
                  <td><span className="reporte-isbn">{c.dpi}</span></td>
                  <td>
                    <span className={c.activo ? "badge-activo" : "badge-inactivo"}>
                      {c.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="td-acciones">
                    <button className="btn-tabla-editar" onClick={() => abrirEditar(c)}>✏ Editar</button>
                    {c.activo && (
                      <button className="btn-tabla-del" onClick={() => handleDesactivar(c.id_cliente)}>🗑 Desactivar</button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="tabla-vacia">No se encontraron clientes</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {modalAbierto && (
        <ModalCliente
          cliente={clienteEditar}
          onGuardar={handleGuardado}
          onCerrar={() => { setModalAbierto(false); setClienteEditar(null); }}
        />
      )}

      <Toast mensaje={toast.mensaje} tipo={toast.tipo} />
    </Layout>
  );
}

export default Clientes;