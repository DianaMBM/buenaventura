import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const iniciarSesion = async (e) => {
    e.preventDefault();

    try {
      const respuesta = await api.post("/auth/login", {
        nombre_usuario: nombreUsuario,
        contrasena: contrasena,
      });

      localStorage.setItem("token", respuesta.data.token);
      localStorage.setItem("rol", respuesta.data.rol);

      navigate("/dashboard");
    } catch (err) {
      setError("Usuario o contraseña incorrectos");
      console.error(err);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <h1>BuenaVentura</h1>
        <p>Sistema de Gestión de Biblioteca</p>

        <form onSubmit={iniciarSesion}>

          <div className="form-group">
            <label>Usuario</label>

            <input
              type="text"
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              placeholder="Ingrese su usuario"
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>

            <input
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Ingrese su contraseña"
            />
          </div>

          {error && (
            <p style={{ color: "red", marginBottom: "10px" }}>
              {error}
            </p>
          )}

          <button type="submit" className="login-btn">
            Iniciar Sesión
          </button>

        </form>

      </div>
    </div>
  );
}

export default Login;