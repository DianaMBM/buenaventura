import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function iniciales(nombre) {
  return nombre.slice(0, 2).toUpperCase();
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function ModalUsuario({ usuario, roles, onGuardar, onCerrar }) {
  const editando = !!usuario;

  const [form, setForm] = useState({
    nombre_usuario: usuario?.nombre_usuario || "",
    contrasena: "",
    id_rol: usuario?.id_rol || (roles[0]?.id_rol ?? ""),
  });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  function actualizar(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function handleGuardar() {
    if (!form.nombre_usuario.trim()) { setError("El nombre de usuario es obligatorio."); return; }
    if (!editando && !form.contrasena) { setError("La contraseña es obligatoria."); return; }
    if (!form.id_rol) { setError("Selecciona un rol."); return; }

    setCargando(true);
    setError("");

    const payload = { nombre_usuario: form.nombre_usuario, id_rol: Number(form.id_rol) };
    if (form.contrasena) payload.contrasena = form.contrasena;

    try {
      const res = editando
        ? await api.put(`/usuarios/${usuario.id_usuario}`, payload)
        : await api.post("/usuarios/", payload);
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
        <h3 className="modal-titulo">
          {editando ? "Editar usuario" : "Nuevo usuario"}
        </h3>

        <div className="modal-field">
          <label className="modal-label">Nombre de usuario</label>
          <input
            className="modal-input"
            value={form.nombre_usuario}
            onChange={(e) => actualizar("nombre_usuario", e.target.value)}
            placeholder="Ej. jperez"
          />
        </div>

        <div className="modal-field">
          <label className="modal-label">
            {editando ? "Nueva contraseña (opcional)" : "Contraseña"}
          </label>
          <input
            className="modal-input"
            type="password"
            value={form.contrasena}
            onChange={(e) => actualizar("contrasena", e.target.value)}
            placeholder={editando ? "Dejar vacío para no cambiar" : "••••••••"}
          />
        </div>

        <div className="modal-field">
          <label className="modal-label">Rol</label>
          <select
            className="modal-input"
            value={form.id_rol}
            onChange={(e) => actualizar("id_rol", e.target.value)}
          >
            {roles.map((r) => (
              <option key={r.id_rol} value={r.id_rol}>{r.nombre_rol}</option>
            ))}
          </select>
        </div>

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-buttons">
          <button className="btn-secondary" onClick={onCerrar} disabled={cargando}>
            Cancelar
          </button>
          <button onClick={handleGuardar} disabled={cargando}>
            {cargando ? "Guardando..." : "Guardar"}
          </button>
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
function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [toast, setToast] = useState({ mensaje: "", tipo: "ok" });

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const [us, rs] = await Promise.all([
        api.get("/usuarios/"),
        api.get("/usuarios/roles"),
      ]);
      setUsuarios(us.data);
      setRoles(rs.data);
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

  const usuariosFiltrados = usuarios.filter((u) =>
    u.nombre_usuario.toLowerCase().includes(busqueda.toLowerCase()) ||
    (u.rol || "").toLowerCase().includes(busqueda.toLowerCase())
  );

  function handleGuardado(data, editando) {
    if (editando) {
      setUsuarios((prev) => prev.map((u) => (u.id_usuario === data.id_usuario ? data : u)));
      mostrarToast("Usuario actualizado correctamente");
    } else {
      setUsuarios((prev) => [...prev, data]);
      mostrarToast("Usuario creado correctamente");
    }
    setModalAbierto(false);
    setUsuarioEditar(null);
  }

  async function handleDesactivar(id) {
    if (!window.confirm("¿Desactivar este usuario?")) return;
    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios((prev) => prev.map((u) => u.id_usuario === id ? { ...u, activo: false } : u));
      mostrarToast("Usuario desactivado");
    } catch {
      mostrarToast("Error al desactivar el usuario", "error");
    }
  }

  function abrirCrear() {
    setUsuarioEditar(null);
    setModalAbierto(true);
  }

  function abrirEditar(usuario) {
    const rolObj = roles.find((r) => r.nombre_rol === usuario.rol);
    setUsuarioEditar({ ...usuario, id_rol: rolObj?.id_rol });
    setModalAbierto(true);
  }

  return (
    <Layout>
      <div className="topbar">
        <span className="topbar-titulo">Gestión de Usuarios</span>
        <button onClick={abrirCrear}>+ Nuevo usuario</button>
      </div>

      <input
        className="search-input"
        placeholder="Buscar por nombre o rol..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      {cargando ? (
        <p className="tabla-cargando">Cargando usuarios...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th className="th-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={4} className="tabla-vacia">No se encontraron usuarios</td>
              </tr>
            ) : (
              usuariosFiltrados.map((u) => (
                <tr key={u.id_usuario}>
                  <td>
                    <span className="avatar">{iniciales(u.nombre_usuario)}</span>
                    {u.nombre_usuario}
                  </td>
                  <td><span className="role-pill">{u.rol || "—"}</span></td>
                  <td>
                    <span className={u.activo ? "badge-activo" : "badge-inactivo"}>
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="td-acciones">
                    <button className="btn-tabla-editar" onClick={() => abrirEditar(u)}>
                      ✏ Editar
                    </button>
                    {u.activo && (
                      <button className="btn-tabla-del" onClick={() => handleDesactivar(u.id_usuario)}>
                        🗑 Desactivar
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {modalAbierto && (
        <ModalUsuario
          usuario={usuarioEditar}
          roles={roles}
          onGuardar={handleGuardado}
          onCerrar={() => { setModalAbierto(false); setUsuarioEditar(null); }}
        />
      )}

      <Toast mensaje={toast.mensaje} tipo={toast.tipo} />
    </Layout>
  );
}

export default Usuarios;