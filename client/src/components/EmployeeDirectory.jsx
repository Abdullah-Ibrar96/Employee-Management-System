import { useEffect, useState } from "react";
import api from "../api/axios";

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "—");
const formatAmount = (value) => Number(value || 0).toLocaleString();

const EmployeeDirectory = () => {
  const [employees, setEmployees] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [employeesResponse, payrollResponse, attendanceResponse] = await Promise.all([
          api.get("/employees"),
          api.get("/payroll"),
          api.get("/attendance"),
        ]);

        setEmployees(employeesResponse.data.employees || []);
        setPayroll(payrollResponse.data.records || []);
        setAttendance(attendanceResponse.data.records || []);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load employee directory.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getEmployeeLeaveSummary = (employee) => {
    const leaveRecords = attendance.filter(
      (record) => record.employee?._id?.toString() === employee.user?._id?.toString() && record.status === "leave"
    );
    return leaveRecords.length;
  };

  const getEmployeeCurrentPay = (employee) => {
    const currentPayroll = payroll
      .filter((record) => record.employee?._id?.toString() === employee.user?._id?.toString())
      .sort((a, b) => (b.year - a.year) || (b.month - a.month))[0];

    return currentPayroll ? currentPayroll.netSalary : employee.salary;
  };

  if (loading) {
    return <p className="center-text">Loading employees...</p>;
  }

  return (
    <div className="page-container wide-page">
      <h2>Employees</h2>
      <p>Read-only employee directory with department, designation, joining date, leave records, and current pay.</p>

      {error && <p className="error-text">{error}</p>}

      <section className="operations-section">
        <table className="user-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Joining Date</th>
              <th>Leave Records</th>
              <th>Current Pay</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee._id}>
                <td>
                  <strong>{employee.user?.name || "Unknown"}</strong>
                  <br />
                  <small>{employee.user?.email || "—"}</small>
                </td>
                <td>{employee.department?.name || "—"}</td>
                <td>{employee.designation?.title || "—"}</td>
                <td>{formatDate(employee.joiningDate)}</td>
                <td>{getEmployeeLeaveSummary(employee)} leave(s)</td>
                <td>{formatAmount(getEmployeeCurrentPay(employee))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default EmployeeDirectory;
