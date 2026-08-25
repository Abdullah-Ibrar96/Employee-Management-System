import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Restricts nested routes to specific roles.
 * Usage: <RoleRoute allowedRoles={["admin"]} />
 * Note: this is a UX convenience only — the real security check
 * happens on the backend via the `authorize` middleware.
 */
const RoleRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <p className="center-text">Loading...</p>;

  if (!user) return <Navigate to="/login" replace />;

  return allowedRoles.includes(user.role) ? (
    <Outlet />
  ) : (
    <Navigate to="/unauthorized" replace />
  );
};

export default RoleRoute;
