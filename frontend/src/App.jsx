import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Libros from "./pages/Libros";
import Clientes from "./pages/Clientes";
import Prestamos from "./pages/Prestamos";
import Usuarios from "./pages/Usuarios";
import Reportes from "./pages/Reportes";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/libros" element={<Libros />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/prestamos" element={<Prestamos />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/reportes" element={<Reportes />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;