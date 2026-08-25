import { useEffect, useState } from "react";
import api from "../api/axios";

const emptyEmployee = { name: "", email: "", password: "", role: "employee", department: "", designation: "", manager: "", salary: "", joiningDate: "", status: "active" };
const emptyPayroll = { employee: "", month: new Date().getMonth() + 1, year: new Date().getFullYear(), basicSalary: "", deductions: 0, bonus: 0 };
const emptyAttendance = { employee: "", date: new Date().toISOString().slice(0, 10), status: "present" };

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "—");
const formatAmount = (value) => Number(value || 0).toLocaleString();

const HROperations = () => {
  const [data, setData] = useState({ employees: [], departments: [], designations: [], payroll: [], attendance: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [employeeForm, setEmployeeForm] = useState(emptyEmployee);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [payrollForm, setPayrollForm] = useState(emptyPayroll);
  const [attendanceForm, setAttendanceForm] = useState(emptyAttendance);

  const loadData = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const [employees, departments, designations, payroll, attendance] = await Promise.all([
        api.get("/employees"),
        api.get("/departments"),
        api.get("/designations"),
        api.get("/payroll"),
        api.get("/attendance"),
      ]);
      setData({
        employees: employees.data.employees || [],
        departments: departments.data.departments || [],
        designations: designations.data.designations || [],
        payroll: payroll.data.records || [],
        attendance: attendance.data.records || [],
      });
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load HR operations data.");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const runAction = async (id, request) => {
    try {
      setActionId(id);
      await request();
      await loadData(false);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Action failed.");
    } finally {
      setActionId(null);
    }
  };

  const submitEmployee = (event) => {
    event.preventDefault();
    const payload = editingEmployeeId
      ? {
          department: employeeForm.department,
          designation: employeeForm.designation,
          manager: employeeForm.manager,
          salary: Number(employeeForm.salary),
          status: employeeForm.status,
        }
      : { ...employeeForm, salary: Number(employeeForm.salary) };

    runAction("employee-form", () => editingEmployeeId
      ? api.put(`/employees/${editingEmployeeId}`, payload)
      : api.post("/employees", payload));
    setEmployeeForm(emptyEmployee);
    setEditingEmployeeId(null);
  };

  const editEmployee = (employee) => {
    setEditingEmployeeId(employee._id);
    setEmployeeForm({
      name: employee.user?.name || "",
      email: employee.user?.email || "",
      password: "",
      role: employee.user?.role || "employee",
      department: employee.department?._id || "",
      designation: employee.designation?._id || "",
      manager: employee.manager?._id || "",
      salary: employee.salary || "",
      joiningDate: "",
      status: employee.status,
    });
  };

  const submitPayroll = (event) => {
    event.preventDefault();
    const payload = {
      ...payrollForm,
      month: Number(payrollForm.month),
      year: Number(payrollForm.year),
      basicSalary: Number(payrollForm.basicSalary),
      deductions: Number(payrollForm.deductions),
      bonus: Number(payrollForm.bonus),
    };
    runAction("payroll-form", () => api.post("/payroll", payload));
    setPayrollForm(emptyPayroll);
  };

  const submitAttendance = (event) => {
    event.preventDefault();
    runAction("attendance-form", () => api.post("/attendance", attendanceForm));
    setAttendanceForm(emptyAttendance);
  };

  const getEmployeeLeaveSummary = (employee) => {
    const leaveRecords = data.attendance.filter((record) => record.employee?._id?.toString() === employee.user?._id?.toString() && record.status === "leave");
    return leaveRecords.length;
  };

  const getEmployeeCurrentPay = (employee) => {
    const currentPayroll = data.payroll
      .filter((record) => record.employee?._id?.toString() === employee.user?._id?.toString())
      .sort((a, b) => (b.year - a.year) || (b.month - a.month))[0];

    return currentPayroll ? currentPayroll.netSalary : employee.salary;
  };

  const managerOptions = data.employees.filter((employee) => employee.user?.role === "manager");

  if (loading) {
    return <p className="center-text">Loading HR operations...</p>;
  }

  return (
    <div className="page-container wide-page">
      <h2>HR Operations</h2>
      <p>Manage employee profiles, payroll, and attendance from one place.</p>

      {error && <p className="error-text">{error}</p>}

      <section className="operations-section">
        <h3>{editingEmployeeId ? "Edit employee" : "Add employee"}</h3>
        <form className="admin-form" onSubmit={submitEmployee}>
          {!editingEmployeeId && (
            <>
              <label>Name<input type="text" value={employeeForm.name} onChange={(event) => setEmployeeForm({ ...employeeForm, name: event.target.value })} required /></label>
              <label>Email<input type="email" value={employeeForm.email} onChange={(event) => setEmployeeForm({ ...employeeForm, email: event.target.value })} required /></label>
              <label>Password<input type="password" value={employeeForm.password} onChange={(event) => setEmployeeForm({ ...employeeForm, password: event.target.value })} required /></label>
              <label>Role<select value={employeeForm.role} onChange={(event) => setEmployeeForm({ ...employeeForm, role: event.target.value })}>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="hr">HR</option>
              </select></label>
            </>
          )}
          <label>Department<select value={employeeForm.department} onChange={(event) => setEmployeeForm({ ...employeeForm, department: event.target.value })} required>
            <option value="">Select department</option>
            {data.departments.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select></label>
          <label>Designation<select value={employeeForm.designation} onChange={(event) => setEmployeeForm({ ...employeeForm, designation: event.target.value })} required>
            <option value="">Select designation</option>
            {data.designations.map((item) => <option key={item._id} value={item._id}>{item.title}</option>)}
          </select></label>
          <label>Manager<select value={employeeForm.manager} onChange={(event) => setEmployeeForm({ ...employeeForm, manager: event.target.value })}>
            <option value="">No manager assigned</option>
            {managerOptions.map((item) => <option key={item._id} value={item._id}>{item.user?.name}</option>)}
          </select></label>
          <label>Salary<input type="number" value={employeeForm.salary} onChange={(event) => setEmployeeForm({ ...employeeForm, salary: event.target.value })} required /></label>
          {!editingEmployeeId && <label>Joining date<input type="date" value={employeeForm.joiningDate} onChange={(event) => setEmployeeForm({ ...employeeForm, joiningDate: event.target.value })} /></label>}
          {editingEmployeeId && <label>Status<select value={employeeForm.status} onChange={(event) => setEmployeeForm({ ...employeeForm, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>}
          <button disabled={actionId === "employee-form"}>{editingEmployeeId ? "Save employee" : "Create employee"}</button>
          {editingEmployeeId && <button type="button" className="secondary-button" onClick={() => { setEditingEmployeeId(null); setEmployeeForm(emptyEmployee); }}>Cancel</button>}
        </form>
      </section>

      <section className="operations-section">
        <h3>Employee List</h3>
        <table className="user-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Joining Date</th>
              <th>Leave Record</th>
              <th>Current Pay</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.employees.map((employee) => (
              <tr key={employee._id}>
                <td>{employee.user?.name}<br /><small>{employee.user?.email}</small></td>
                <td>{employee.user?.role}</td>
                <td>{employee.department?.name}</td>
                <td>{employee.designation?.title}</td>
                <td>{formatDate(employee.joiningDate)}</td>
                <td>{getEmployeeLeaveSummary(employee)} leave(s)</td>
                <td>{formatAmount(getEmployeeCurrentPay(employee))}</td>
                <td>{employee.status}</td>
                <td>
                  <button type="button" onClick={() => editEmployee(employee)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="operations-section">
        <h3>Payroll</h3>
        <form className="admin-form" onSubmit={submitPayroll}>
          <label>Employee<select value={payrollForm.employee} onChange={(event) => setPayrollForm({ ...payrollForm, employee: event.target.value })} required>
            <option value="">Select employee</option>
            {data.employees.map((item) => <option key={item.user?._id} value={item.user?._id}>{item.user?.name}</option>)}
          </select></label>
          <label>Month<input type="number" value={payrollForm.month} onChange={(event) => setPayrollForm({ ...payrollForm, month: event.target.value })} required /></label>
          <label>Year<input type="number" value={payrollForm.year} onChange={(event) => setPayrollForm({ ...payrollForm, year: event.target.value })} required /></label>
          <label>Basic salary<input type="number" value={payrollForm.basicSalary} onChange={(event) => setPayrollForm({ ...payrollForm, basicSalary: event.target.value })} required /></label>
          <label>Deductions<input type="number" value={payrollForm.deductions} onChange={(event) => setPayrollForm({ ...payrollForm, deductions: event.target.value })} /></label>
          <label>Bonus<input type="number" value={payrollForm.bonus} onChange={(event) => setPayrollForm({ ...payrollForm, bonus: event.target.value })} /></label>
          <button disabled={actionId === "payroll-form"}>Generate payroll</button>
        </form>
        <table className="user-table">
          <thead><tr><th>Employee</th><th>Period</th><th>Net salary</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {data.payroll.map((record) => (
              <tr key={record._id}>
                <td>{record.employee?.name}</td>
                <td>{record.month}/{record.year}</td>
                <td>{formatAmount(record.netSalary)}</td>
                <td>{record.status}</td>
                <td>{record.status === "pending" && <button type="button" onClick={() => runAction(`payroll-${record._id}`, () => api.put(`/payroll/${record._id}/pay`))}>Mark paid</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="operations-section">
        <h3>Attendance</h3>
        <form className="admin-form" onSubmit={submitAttendance}>
          <label>Employee<select value={attendanceForm.employee} onChange={(event) => setAttendanceForm({ ...attendanceForm, employee: event.target.value })} required>
            <option value="">Select employee</option>
            {data.employees.map((item) => <option key={item.user?._id} value={item.user?._id}>{item.user?.name}</option>)}
          </select></label>
          <label>Date<input type="date" value={attendanceForm.date} onChange={(event) => setAttendanceForm({ ...attendanceForm, date: event.target.value })} required /></label>
          <label>Status<select value={attendanceForm.status} onChange={(event) => setAttendanceForm({ ...attendanceForm, status: event.target.value })}>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="leave">Leave</option>
            <option value="half-day">Half-day</option>
          </select></label>
          <button disabled={actionId === "attendance-form"}>Save attendance</button>
        </form>
        <table className="user-table">
          <thead><tr><th>Employee</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {data.attendance.map((record) => (
              <tr key={record._id}><td>{record.employee?.name}</td><td>{formatDate(record.date)}</td><td>{record.status}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default HROperations;
