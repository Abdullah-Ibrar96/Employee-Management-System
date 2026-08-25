import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import AttendanceWidget from "../components/dashboard/AttendanceWidget";
import PayrollWidget from "../components/dashboard/PayrollWidget";
import EmployeeSummaryWidget from "../components/hr-dashboard/EmployeeSummaryWidget";
import DepartmentSummaryWidget from "../components/hr-dashboard/DepartmentSummaryWidget";
import PendingLeaveRequestsWidget from "../components/hr-dashboard/PendingLeaveRequestsWidget";
import ReportsOverviewWidget from "../components/hr-dashboard/ReportsOverviewWidget";

const HRDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      const { data } = await api.get("/hr-dashboard/summary");
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load HR dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) return <p className="center-text">Loading HR dashboard...</p>;
  if (error) return <p className="error-text center-text">{error}</p>;

  const { employeeSummary, attendanceSummary, pendingLeaves, payrollSummary, departmentSummary, reportsOverview } = summary;

  return (
    <div className="page-container wide-page">
      <h2>HR Dashboard</h2>

      <div className="widget-grid">
        <EmployeeSummaryWidget data={employeeSummary} />
        <AttendanceWidget data={attendanceSummary} />
        <PayrollWidget data={payrollSummary} />
        <DepartmentSummaryWidget departments={departmentSummary} />
        <ReportsOverviewWidget data={reportsOverview} />
        <PendingLeaveRequestsWidget
          count={pendingLeaves.count}
          requests={pendingLeaves.requests}
          onReviewed={fetchSummary}
        />
      </div>
    </div>
  );
};

export default HRDashboard;
