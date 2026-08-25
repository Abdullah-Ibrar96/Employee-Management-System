import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Available system roles
const ROLES = ["employee", "manager", "hr", "admin"];
const STAFF_ROLES = ["employee", "manager", "hr"];

const AdminPanel = () => {
  const { user: currentUser, refreshSession } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/admin/users");

      setUsers(data.users);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Update user role
  const handleRoleChange = async (id, currentRole, newRole) => {
    if (currentRole === newRole) return;

    try {
      setUpdatingUserId(id);

      await api.put(`/admin/users/${id}/role`, {
        role: newRole,
      });

      // Update local state and refresh the auth context so the current user
      // sees the new permissions immediately without a manual browser refresh.
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === id ? { ...user, role: newRole } : user
        )
      );

      await refreshSession();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  if (loading) {
    return <p className="center-text">Loading users...</p>;
  }

  return (
    <div className="page-container wide-page">
      <h2>Admin Panel</h2>

      <p>
        Manage user roles. Staff roles require an Employee profile first.
      </p>

      {error && <p className="error-text">{error}</p>}

      <table className="user-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Current Role</th>
            <th>Employee Profile</th>
            <th>Change Role</th>
          </tr>
        </thead>

        <tbody>
          {users.map((account) => {
            const isCurrentUser = account._id === currentUser?.id;
            const profile = account.employeeProfile;
            const needsProfile = STAFF_ROLES.includes(account.role) && !profile;

            return (
              <tr key={account._id}>
                <td>{account.name}{isCurrentUser ? " (You)" : ""}</td>
                <td>{account.email}</td>
                <td>{account.role}</td>
                <td>
                  {profile ? (
                    <>
                      <span className={profile.status === "active" ? "success-text" : "error-text"}>
                        {profile.status === "active" ? "Active profile" : "Inactive profile"}
                      </span>
                      <br />
                      <small>{profile.department?.name || "No department"} · {profile.designation?.title || "No designation"}</small>
                    </>
                  ) : (
                    <span className={needsProfile ? "error-text" : "muted-text"}>
                      {needsProfile ? "Profile required" : "Not required"}
                    </span>
                  )}
                </td>

                <td>
                  <select
                    value={account.role}
                    disabled={updatingUserId === account._id || isCurrentUser}
                    title={isCurrentUser ? "You cannot change your own role." : undefined}
                    onChange={(e) =>
                      handleRoleChange(
                        account._id,
                        account.role,
                        e.target.value
                      )
                    }
                  >
                    {ROLES.map((role) => (
                      <option
                        key={role}
                        value={role}
                        disabled={STAFF_ROLES.includes(role) && !profile && role !== account.role}
                      >
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                      </option>
                    ))}
                  </select>
                  {!profile && (
                    <small className="profile-guidance">
                      <Link to="/admin/operations">Create an Employee profile</Link> before assigning a staff role.
                    </small>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AdminPanel;
