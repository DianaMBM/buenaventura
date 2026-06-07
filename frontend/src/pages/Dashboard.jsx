import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";
import { BookOpen, Users, ClipboardList, ShieldCheck, LayoutDashboard } from "lucide-react";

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
      const [libros, clientes, prestamos, usuarios] = await Promise.all([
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
    { titulo: "Libros",    valor: datos.libros,    Icono: BookOpen,      color: "#2563eb", bg: "#dbeafe" },
    { titulo: "Clientes",  valor: datos.clientes,  Icono: Users,         color: "#16a34a", bg: "#dcfce7" },
    { titulo: "Préstamos", valor: datos.prestamos, Icono: ClipboardList, color: "#ea580c", bg: "#ffedd5" },
    { titulo: "Usuarios",  valor: datos.usuarios,  Icono: ShieldCheck,   color: "#7c3aed", bg: "#ede9fe" },
  ];

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <LayoutDashboard size={24} color="#2563eb" />
          <h1 className="dashboard-title">Dashboard</h1>
        </div>

        <div className="dashboard-grid">
          {cards.map(({ titulo, valor, Icono, color, bg }) => (
            <div className="stat-card" key={titulo}>
              <div className="stat-icon" style={{ background: bg }}>
                <Icono size={24} color={color} />
              </div>
              <div className="stat-info">
                <h3>{titulo}</h3>
                <h2>{valor}</h2>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;