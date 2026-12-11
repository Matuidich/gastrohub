import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import StateNotice from "../components/StateNotice";
import type { Role } from "../types/auth";

export default function ProtectedRoute({ allowedRoles }: { allowedRoles: Role[] }) {
  const { user, loading, sessionError, retrySession, logout } = useAuth();
  const location = useLocation();

  if (loading || sessionError) {
    return (
      <main id="contenido" className="shell page" tabIndex={-1}>
        <h1>Tu sesión</h1>
        <StateNotice loading={loading} loadingText="Verificando sesión…" error={sessionError} onRetry={retrySession} />
        {sessionError && <button className="button secondary" onClick={logout}>Volver al ingreso</button>}
      </main>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/menu" replace />;
  return <Outlet />;
}
