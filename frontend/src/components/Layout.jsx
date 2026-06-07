import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div className="layout">
      <Sidebar />

      <main className="content">
        <div className="topbar">
          <h2>Biblioteca BuenaVentura</h2>

          <div className="user-info">
            {localStorage.getItem("rol")}
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}

export default Layout;