import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function Dashboard() {
  const [datos, setDatos] = useState({
    libros: 0,
    clientes: 0,
    prestamos: 0,
    usuarios: 0,
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [libros, clientes, prestamos, usuarios] =
        await Promise.all([
          api.get("/libros/"),
          api.get("/clientes/"),
          api.get("/prestamos/"),
          api.get("/usuarios/"),
        ]);

      setDatos({
        libros: libros.data.length,
        clientes: clientes.data.length,
        prestamos: prestamos.data.length,
        usuarios: usuarios.data.length,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const cards = [
    {
      titulo: "Libros",
      valor: datos.libros,
      color: "blue",
      icono: "📚",
    },
    {
      titulo: "Clientes",
      valor: datos.clientes,
      color: "green",
      icono: "👥",
    },
    {
      titulo: "Préstamos",
      valor: datos.prestamos,
      color: "orange",
      icono: "📄",
    },
    {
      titulo: "Usuarios",
      valor: datos.usuarios,
      color: "purple",
      icono: "🔐",
    },
  ];

  return (
    <Layout>
      <div className="dashboard-container">
        <h1 className="dashboard-title">📊 Dashboard</h1>

        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-info">
              <h3>Libros</h3>
              <h2>{datos.libros}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>Clientes</h3>
              <h2>{datos.clientes}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📄</div>
            <div className="stat-info">
              <h3>Préstamos</h3>
              <h2>{datos.prestamos}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🔐</div>
            <div className="stat-info">
              <h3>Usuarios</h3>
              <h2>{datos.usuarios}</h2>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;