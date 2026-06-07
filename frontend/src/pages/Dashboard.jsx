import Layout from "../components/Layout";

function Dashboard() {
  return (
    <Layout>
      <h1>Dashboard</h1>

      <br />

      <div className="cards">
        <div className="card">
          <h3>Libros</h3>
          <p>Administrar catálogo</p>
        </div>

        <div className="card">
          <h3>Clientes</h3>
          <p>Administrar usuarios</p>
        </div>

        <div className="card">
          <h3>Préstamos</h3>
          <p>Control de préstamos</p>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;