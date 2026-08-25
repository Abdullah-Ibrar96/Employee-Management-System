import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathForRole } from "../utils/dashboardRoutes";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Employee Management System
      </Link>

      <div className="nav-links">
        {isAuthenticated ? (
          <>
            {/* Primary Dashboard */}
            <Link to={getDashboardPathForRole(user?.role)}>
              Dashboard
            </Link>

            {/* Common Links */}
            <Link to="/profile">Profile</Link>
            <Link to="/change-password">Change Password</Link>

            {/* HR Dashboard Links */}
            {user?.role === "hr" && (
              <>
                <Link to="/hr/dashboard">HR Dashboard</Link>
                <Link to="/hr/operations">HR Operations</Link>
                <Link to="/hr/people">People</Link>
                <Link to="/hr/leaves">Leave Review</Link>
              </>
            )}

            {(user?.role === "admin" || user?.role === "manager") && (
              <Link to="/manager/dashboard">Manager Dashboard</Link>
            )}

            {/* Admin Links */}
            {user?.role === "admin" && (
              <>
                <Link to="/admin/users">Manage Users</Link>
                <Link to="/admin/operations">Operations</Link>
              </>
            )}

            {/* HR Links */}
            {user?.role === "hr" && (
              <Link to="/employees">Employees</Link>
            )}

            {/* Manager Links */}
            {user?.role === "manager" && (
              <Link to="/tasks">Tasks</Link>
            )}

            {/* Employee Links */}
            {user?.role === "employee" && (
              <Link to="/my-tasks">My Tasks</Link>
            )}

            {/* Logged-in User Role */}
            <span className="role-badge">
              {user?.role?.toUpperCase()}
            </span>

            <button
              onClick={handleLogout}
              className="btn-link"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
