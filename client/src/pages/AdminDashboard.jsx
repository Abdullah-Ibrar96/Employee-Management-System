import { useEffect, useState } from "react";
import api from "../api/axios";
import SummaryCard from "../components/dashboard/SummaryCard";
import AttendanceWidget from "../components/dashboard/AttendanceWidget";
import LeaveWidget from "../components/dashboard/LeaveWidget";
import PayrollWidget from "../components/dashboard/PayrollWidget";
import RecentActivities from "../components/dashboard/RecentActivities";

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get("/dashboard/summary");
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return <p className="center-text">Loading dashboard...</p>;
  if (error) return <p className="error-text center-text">{error}</p>;

  const { cards, attendanceSummary, leaveSummary, payrollSummary, recentActivities } = summary;

  const cardConfig = [
    { label: "Total Employees", value: cards.totalEmployees, accent: "#2563eb" },
    { label: "Total HR", value: cards.totalHR, accent: "#7c3aed" },
    { label: "Total Managers", value: cards.totalManagers, accent: "#0891b2" },
    { label: "Total Departments", value: cards.totalDepartments, accent: "#ea580c" },
    { label: "Total Designations", value: cards.totalDesignations, accent: "#ca8a04" },
    { label: "Total Tasks", value: cards.totalTasks, accent: "#4b5563" },
    { label: "Pending Tasks", value: cards.pendingTasks, accent: "#d97706" },
    { label: "Completed Tasks", value: cards.completedTasks, accent: "#16a34a" },
  ];

  return (
    <div className="page-container wide-page">
      <h2>Admin Dashboard</h2>

      <div className="dashboard-grid">
        {cardConfig.map((c) => (
          <SummaryCard key={c.label} label={c.label} value={c.value} accent={c.accent} />
        ))}
      </div>

      <div className="widget-grid">
        <AttendanceWidget data={attendanceSummary} />
        <LeaveWidget data={leaveSummary} />
        <PayrollWidget data={payrollSummary} />
        <RecentActivities activities={recentActivities} />
      </div>
    </div>
  );
};

export default AdminDashboard;
