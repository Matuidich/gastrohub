import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";
import StateNotice from "../components/StateNotice";
import ProtectedRoute from "./ProtectedRoute";

const LoginPage = lazy(() => import("../pages/LoginPage"));
const MenuPage = lazy(() => import("../pages/MenuPage"));
const AdminPage = lazy(() => import("../pages/AdminPage"));
const CategoriesPage = lazy(() => import("../pages/CategoriesPage"));
const OrdersPage = lazy(() => import("../pages/OrdersPage"));

export default function AppRoutes() {
  return (
    <Suspense fallback={
      <main id="contenido" className="shell page" tabIndex={-1}>
        <StateNotice loading error="" loadingText="Cargando página…" />
      </main>
    }>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute allowedRoles={["admin", "guest"]} />}>
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/pedidos" element={<OrdersPage />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/categorias" element={<CategoriesPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
