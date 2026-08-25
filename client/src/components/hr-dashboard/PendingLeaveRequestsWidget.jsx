import { useState } from "react";
import api from "../../api/axios";

const PendingLeaveRequestsWidget = ({ count, requests, onReviewed }) => {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const handleReview = async (id, status) => {
    setError("");
    setBusyId(id);
    try {
      await api.put(`/leaves/${id}/review`, { status });
      onReviewed(); // tell parent to refetch dashboard data
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update leave request");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="widget-card wide-widget">
      <h3>Pending Leave Requests ({count})</h3>
      {error && <p className="error-text">{error}</p>}

      {requests.length === 0 ? (
        <p className="muted-text">No pending leave requests.</p>
      ) : (
        <ul className="activity-list">
          {requests.map((r) => (
            <li key={r._id}>
              <span className="activity-desc">
                <strong>{r.employee?.name || "Unknown"}</strong> — {r.leaveType} leave
                ({new Date(r.startDate).toLocaleDateString()} – {new Date(r.endDate).toLocaleDateString()})
              </span>
              <span className="leave-actions">
                <button
                  className="btn-approve"
                  disabled={busyId === r._id}
                  onClick={() => handleReview(r._id, "approved")}
                >
                  Approve
                </button>
                <button
                  className="btn-reject"
                  disabled={busyId === r._id}
                  onClick={() => handleReview(r._id, "rejected")}
                >
                  Reject
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PendingLeaveRequestsWidget;
