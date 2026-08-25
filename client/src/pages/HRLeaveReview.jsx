import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const HRLeaveReview = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadLeaves = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/leaves");
      setLeaves(data.leaves || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const filteredLeaves = useMemo(() => {
    return leaves.filter((leave) => {
      const matchesStatus = statusFilter === "all" || leave.status === statusFilter;
      const search = searchTerm.trim().toLowerCase();
      const matchesSearch = !search || [
        leave.employee?.name || "",
        leave.employee?.email || "",
        leave.leaveType || "",
        leave.reason || "",
      ].join(" ").toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [leaves, searchTerm, statusFilter]);

  const handleReview = async (id, nextStatus) => {
    try {
      setBusyId(id);
      await api.put(`/leaves/${id}/review`, { status: nextStatus });
      await loadLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update leave request.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <p className="center-text">Loading leave requests...</p>;
  }

  return (
    <div className="page-container wide-page">
      <h2>Leave Review</h2>
      <p>Review, search, filter, and process leave requests for the organization.</p>

      {error && <p className="error-text">{error}</p>}

      <div className="operations-section">
        <div className="admin-form" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
          <label>
            Search
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Employee or leave type"
            />
          </label>
          <label>
            Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
        </div>

        <table className="user-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Type</th>
              <th>Dates</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeaves.map((leave) => (
              <tr key={leave._id}>
                <td>
                  <strong>{leave.employee?.name || "Unknown"}</strong>
                  <br />
                  <small>{leave.employee?.email}</small>
                </td>
                <td>{leave.leaveType}</td>
                <td>
                  {new Date(leave.startDate).toLocaleDateString()} – {new Date(leave.endDate).toLocaleDateString()}
                </td>
                <td>{leave.status}</td>
                <td>
                  {leave.status === "pending" ? (
                    <>
                      <button type="button" disabled={busyId === leave._id} onClick={() => handleReview(leave._id, "approved")}>Approve</button>
                      <button type="button" className="danger-button" disabled={busyId === leave._id} onClick={() => handleReview(leave._id, "rejected")}>Reject</button>
                    </>
                  ) : (
                    <span className="muted-text">Reviewed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HRLeaveReview;
