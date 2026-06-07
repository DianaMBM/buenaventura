import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2>BuenaVentura</h2>

      <Link to="/dashboard">Dashboard</Link>

      <Link to="/libros">Libros</Link>

      <Link to="/clientes">Clientes</Link>

      <Link to="/prestamos">Préstamos</Link>

      <Link to="/reportes">Reportes</Link>

      <Link to="/usuarios">Usuarios</Link>
    </div>
  );
}

export default Sidebar;