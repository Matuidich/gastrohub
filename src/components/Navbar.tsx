import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="logo" aria-label="GastroHub, inicio">
          <img src="/gastrohub.svg" alt="" width="35" height="35" />
          Gastro<span>Hub</span>
        </NavLink>
        <nav aria-label="Navegación principal">
          <NavLink end to="/">Inicio</NavLink>
          <NavLink to="/menu">Menú</NavLink>
          {user && <NavLink to="/pedidos">Pedidos</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Administración</NavLink>}
        </nav>
        {user ? (
          <button className="button nav-button" type="button" onClick={handleLogout}>Cerrar sesión</button>
        ) : (
          <NavLink to="/login" className="button nav-button">Iniciar sesión</NavLink>
        )}
      </div>
    </header>
  );
}
