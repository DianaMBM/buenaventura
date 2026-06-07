import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);

  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: "",
    apellido: "",
    telefono: "",
    correo: "",
    dpi: "",
  });

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    try {
      const res = await api.get("/clientes/");
      setClientes(res.data);
    } catch (error) {
      console.error("Error cargando clientes:", error);
    }
  };

  const guardarCliente = async (e) => {
    e.preventDefault();

    try {
      await api.post("/clientes/", nuevoCliente);

      alert("Cliente creado correctamente");

      setMostrarModal(false);

      setNuevoCliente({
        nombre: "",
        apellido: "",
        telefono: "",
        correo: "",
        dpi: "",
      });

      cargarClientes();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || "Error al guardar cliente");
    }
  };

  const clientesFiltrados = clientes.filter(
    (c) =>
      c.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.apellido?.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.dpi?.includes(busqueda)
  );

  return (
    <Layout>
      <div className="page-header">
        <h1>Gestión de Clientes</h1>

        <button
          className="btn-primary"
          onClick={() => setMostrarModal(true)}
        >
          + Nuevo Cliente
        </button>
      </div>

      <input
        type="text"
        className="search-input"
        placeholder="Buscar cliente..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Correo</th>
            <th>Teléfono</th>
            <th>DPI</th>
            <th>Estado</th>
          </tr>
        </thead>

        <tbody>
          {clientesFiltrados.length > 0 ? (
            clientesFiltrados.map((c) => (
              <tr key={c.id_cliente}>
                <td>{c.nombre}</td>
                <td>{c.apellido}</td>
                <td>{c.correo}</td>
                <td>{c.telefono}</td>
                <td>{c.dpi}</td>
                <td>
                  {c.activo ? (
                    <span className="badge-activo">Activo</span>
                  ) : (
                    <span className="badge-inactivo">Inactivo</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">No hay clientes</td>
            </tr>
          )}
        </tbody>
      </table>

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Nuevo Cliente</h2>

            <form onSubmit={guardarCliente}>
              <input
                placeholder="Nombre"
                value={nuevoCliente.nombre}
                onChange={(e) =>
                  setNuevoCliente({
                    ...nuevoCliente,
                    nombre: e.target.value,
                  })
                }
                required
              />

              <input
                placeholder="Apellido"
                value={nuevoCliente.apellido}
                onChange={(e) =>
                  setNuevoCliente({
                    ...nuevoCliente,
                    apellido: e.target.value,
                  })
                }
              />

              <input
                placeholder="Teléfono"
                value={nuevoCliente.telefono}
                onChange={(e) =>
                  setNuevoCliente({
                    ...nuevoCliente,
                    telefono: e.target.value,
                  })
                }
              />

              <input
                placeholder="Correo"
                value={nuevoCliente.correo}
                onChange={(e) =>
                  setNuevoCliente({
                    ...nuevoCliente,
                    correo: e.target.value,
                  })
                }
              />

              <input
                placeholder="DPI"
                value={nuevoCliente.dpi}
                onChange={(e) =>
                  setNuevoCliente({
                    ...nuevoCliente,
                    dpi: e.target.value,
                  })
                }
                required
              />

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

export default Clientes;