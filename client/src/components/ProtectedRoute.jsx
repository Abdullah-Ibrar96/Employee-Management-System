import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Blocks access to nested routes unless the user has a valid session.
const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <p className="center-text">Loading...</p>;

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
