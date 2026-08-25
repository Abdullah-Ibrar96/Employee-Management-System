import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathForRole } from "../utils/dashboardRoutes";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role) {
      navigate(getDashboardPathForRole(user.role), { replace: true });
    }
  }, [navigate, user?.role]);

  return (
    <div className="page-container">
      <h2>Dashboard</h2>
      <p>Welcome back, <strong>{user.name}</strong>.</p>
      <div className="info-card">
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <p>
          <strong>Last login:</strong>{" "}
          {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "First login"}
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
