import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import EmployeeTasksWidget from "../components/employee-dashboard/EmployeeTasksWidget";
import EmployeeAttendanceWidget from "../components/employee-dashboard/EmployeeAttendanceWidget";
import EmployeeLeaveWidget from "../components/employee-dashboard/EmployeeLeaveWidget";
import EmployeePayrollWidget from "../components/employee-dashboard/EmployeePayrollWidget";
import PersonalProfileWidget from "../components/employee-dashboard/PersonalProfileWidget";

const EmployeeDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      const { data } = await api.get("/employee-dashboard/summary");
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) return <p className="center-text">Loading your dashboard...</p>;
  if (error) return <p className="error-text center-text">{error}</p>;

  const { assignedTasks, attendanceSummary, leaveStatus, payrollSummary, personalProfile } = summary;

  return (
    <div className="page-container wide-page">
      <h2>My Dashboard</h2>

      <div className="widget-grid">
        <PersonalProfileWidget data={personalProfile} />
        <EmployeeAttendanceWidget data={attendanceSummary} />
        <EmployeePayrollWidget data={payrollSummary} />
        <EmployeeTasksWidget data={assignedTasks} onUpdated={fetchSummary} />
        <EmployeeLeaveWidget data={leaveStatus} onUpdated={fetchSummary} />
      </div>
    </div>
  );
};

export default EmployeeDashboard;
