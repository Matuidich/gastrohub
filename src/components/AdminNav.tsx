import { NavLink } from "react-router-dom";

export default function AdminNav() {
  return (
    <nav className="section-nav" aria-label="Gestión del restaurante">
      <NavLink end to="/admin">Platos</NavLink>
      <NavLink to="/admin/categorias">Categorías</NavLink>
      <NavLink to="/pedidos">Pedidos</NavLink>
    </nav>
  );
}
