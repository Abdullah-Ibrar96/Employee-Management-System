import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import PendingLeaveRequestsWidget from "../components/hr-dashboard/PendingLeaveRequestsWidget";
import TeamOverviewWidget from "../components/manager-dashboard/TeamOverviewWidget";
import TeamHierarchyWidget from "../components/manager-dashboard/TeamHierarchyWidget";
import AssignedTasksWidget from "../components/manager-dashboard/AssignedTasksWidget";
import TeamPerformanceWidget from "../components/manager-dashboard/TeamPerformanceWidget";

const ManagerDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      const { data } = await api.get("/manager-dashboard/summary");
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load manager dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) return <p className="center-text">Loading manager dashboard...</p>;
  if (error) return <p className="error-text center-text">{error}</p>;

  const { scope, teamOverview, teamHierarchy, assignedTasks, pendingTeamLeaves, teamPerformance } = summary;
  const isOrganizationOverview = scope === "organization";

  return (
    <div className="page-container wide-page">
      <h2>{isOrganizationOverview ? "Organization Overview" : "Manager Dashboard"}</h2>

      <div className="widget-grid">
        <TeamOverviewWidget data={teamOverview} />
        <TeamPerformanceWidget data={teamPerformance} />
        <TeamHierarchyWidget
          hierarchy={teamHierarchy}
          isOrganizationOverview={isOrganizationOverview}
        />
        <AssignedTasksWidget data={assignedTasks} />
        <PendingLeaveRequestsWidget
          count={pendingTeamLeaves.count}
          requests={pendingTeamLeaves.requests}
          onReviewed={fetchSummary}
        />
      </div>
    </div>
  );
};

export default ManagerDashboard;
