import { Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { getDashboardPathForRole } from "./utils/dashboardRoutes";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import ChangePassword from "./pages/ChangePassword";
import Unauthorized from "./pages/Unauthorized";

// Common Pages
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

// Dashboard Pages
import AdminDashboard from "./pages/AdminDashboard";
import HRDashboard from "./pages/HRDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";

// Admin Pages
import AdminPanel from "./pages/AdminPanel";
import AdminOperations from "./pages/AdminOperations";
import HRPeopleManagement from "./pages/HRPeopleManagement";
import HRLeaveReview from "./pages/HRLeaveReview";
import HROperations from "./pages/HROperations";
import EmployeeDirectory from "./components/EmployeeDirectory";

const RoleBasedHomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  return <Navigate to={getDashboardPathForRole(user?.role)} replace />;
};

function App() {
  return (
    <AuthProvider>
      <Navbar />

      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={<RoleBasedHomeRedirect />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/unauthorized"
          element={<Unauthorized />}
        />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>

          {/* Common Routes */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/change-password"
            element={<ChangePassword />}
          />

          {/* Employee Dashboard */}
          <Route
            element={
              <RoleRoute
                allowedRoles={[
                  "admin",
                  "hr",
                  "manager",
                  "employee",
                ]}
              />
            }
          >
            <Route
              path="/employee/dashboard"
              element={<EmployeeDashboard />}
            />
          </Route>

          {/* Admin Dashboard */}
          <Route
            element={
              <RoleRoute
                allowedRoles={["admin"]}
              />
            }
          >
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
          </Route>

          {/* HR Dashboard */}
          <Route
            element={
              <RoleRoute
                allowedRoles={["hr"]}
              />
            }
          >
            <Route
              path="/hr/dashboard"
              element={<HRDashboard />}
            />
            <Route
              path="/hr/people"
              element={<HRPeopleManagement />}
            />
            <Route
              path="/hr/leaves"
              element={<HRLeaveReview />}
            />
            <Route
              path="/hr/operations"
              element={<HROperations />}
            />
            <Route
              path="/employees"
              element={<EmployeeDirectory />}
            />
          </Route>

          {/* Manager Dashboard */}
          <Route
            element={
              <RoleRoute
                allowedRoles={[
                  "admin",
                  "manager",
                ]}
              />
            }
          >
            <Route
              path="/manager/dashboard"
              element={<ManagerDashboard />}
            />
          </Route>

          {/* User Management */}
          <Route
            element={
              <RoleRoute
                allowedRoles={[
                  "admin",
                ]}
              />
            }
          >
            <Route
              path="/admin/users"
              element={<AdminPanel />}
            />
            <Route
              path="/admin/operations"
              element={<AdminOperations />}
            />
          </Route>

        </Route>

        {/* 404 */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;
