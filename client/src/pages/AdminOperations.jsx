import { useEffect, useState } from "react";
import api from "../api/axios";

const emptyEmployee = { userId: "", name: "", role: "employee", department: "", designation: "", manager: "", salary: "", joiningDate: "", status: "active" };
const emptyDepartment = { name: "", description: "" };
const emptyDesignation = { title: "", department: "" };
const emptyTask = { title: "", description: "", assignedTo: "", dueDate: "" };
const emptyPayroll = { employee: "", month: new Date().getMonth() + 1, year: new Date().getFullYear(), basicSalary: "", deductions: 0, bonus: 0 };
const emptyAttendance = { employee: "", date: new Date().toISOString().slice(0, 10), status: "present" };

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "—");
const formatAmount = (value) => Number(value || 0).toLocaleString();

const AdminOperations = () => {
  const [data, setData] = useState({ employees: [], users: [], departments: [], designations: [], tasks: [], leaves: [], payroll: [], attendance: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [employeeForm, setEmployeeForm] = useState(emptyEmployee);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [departmentForm, setDepartmentForm] = useState(emptyDepartment);
  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [designationForm, setDesignationForm] = useState(emptyDesignation);
  const [editingDesignationId, setEditingDesignationId] = useState(null);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [payrollForm, setPayrollForm] = useState(emptyPayroll);
  const [attendanceForm, setAttendanceForm] = useState(emptyAttendance);

  const loadData = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const [employees, users, departments, designations, tasks, leaves, payroll, attendance] = await Promise.all([
        api.get("/employees"), api.get("/admin/users"), api.get("/departments"), api.get("/designations"),
        api.get("/tasks"), api.get("/leaves"), api.get("/payroll"), api.get("/attendance"),
      ]);
      setData({
        employees: employees.data.employees, users: users.data.users, departments: departments.data.departments,
        designations: designations.data.designations, tasks: tasks.data.tasks, leaves: leaves.data.leaves,
        payroll: payroll.data.records, attendance: attendance.data.records,
      });
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load administration data.");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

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
      ? { department: employeeForm.department, designation: employeeForm.designation, manager: employeeForm.manager, salary: Number(employeeForm.salary), status: employeeForm.status }
      : {
          userId: employeeForm.userId,
          department: employeeForm.department,
          designation: employeeForm.designation,
          manager: employeeForm.manager,
          salary: Number(employeeForm.salary),
          joiningDate: employeeForm.joiningDate,
        };
    runAction("employee-form", () => editingEmployeeId ? api.put(`/employees/${editingEmployeeId}`, payload) : api.post("/employees", payload));
    setEmployeeForm(emptyEmployee); setEditingEmployeeId(null);
  };

  const editEmployee = (employee) => {
    setEditingEmployeeId(employee._id);
    setEmployeeForm({ userId: employee.user?._id || "", name: employee.user?.name || "", role: employee.user?.role || "employee", department: employee.department?._id || "", designation: employee.designation?._id || "", manager: employee.manager?._id || "", salary: employee.salary || "", joiningDate: "", status: employee.status });
  };

  const handleUserChange = (userId) => {
    const selectedUser = data.users.find((user) => user._id === userId);
    setEmployeeForm({
      ...employeeForm,
      userId,
      name: selectedUser?.name || "",
      role: selectedUser?.role || "employee",
    });
  };

  const submitDepartment = (event) => {
    event.preventDefault();
    runAction("department-form", () => editingDepartmentId ? api.put(`/departments/${editingDepartmentId}`, departmentForm) : api.post("/departments", departmentForm));
    setDepartmentForm(emptyDepartment); setEditingDepartmentId(null);
  };

  const submitDesignation = (event) => {
    event.preventDefault();
    runAction("designation-form", () => editingDesignationId ? api.put(`/designations/${editingDesignationId}`, designationForm) : api.post("/designations", designationForm));
    setDesignationForm(emptyDesignation); setEditingDesignationId(null);
  };

  const submitTask = (event) => {
    event.preventDefault();
    runAction("task-form", () => api.post("/tasks", taskForm));
    setTaskForm(emptyTask);
  };

  const submitPayroll = (event) => {
    event.preventDefault();
    const payload = { ...payrollForm, month: Number(payrollForm.month), year: Number(payrollForm.year), basicSalary: Number(payrollForm.basicSalary), deductions: Number(payrollForm.deductions), bonus: Number(payrollForm.bonus) };
    runAction("payroll-form", () => api.post("/payroll", payload));
    setPayrollForm(emptyPayroll);
  };

  const submitAttendance = (event) => {
    event.preventDefault();
    runAction("attendance-form", () => api.post("/attendance", attendanceForm));
    setAttendanceForm(emptyAttendance);
  };

  const deleteEmployee = (employee) => {
    if (window.confirm(`Delete ${employee.user?.name}'s employee profile and user account?`)) runAction(`employee-${employee._id}`, () => api.delete(`/employees/${employee._id}`));
  };

  const userOptions = data.users.filter((user) => user.role !== "admin");
  const eligibleUsers = data.users.filter((user) => user.role !== "admin" && !user.employeeProfile);
  const managerOptions = data.users.filter((user) => user.role === "manager");
  const field = (label, value, onChange, options = null, type = "text", required = true, disabled = false) => (
    <label>
      {label}
      {options ? (
        <select value={value} onChange={(event) => onChange(event.target.value)} required={required} disabled={disabled}>
          {options}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          disabled={disabled}
        />
      )}
    </label>
  );

  if (loading) return <p className="center-text">Loading operations workspace...</p>;

  return (
    <div className="page-container wide-page admin-operations">
      <div className="page-heading"><div><h2>Operations</h2><p>Manage employee, department, designation, leave, payroll, and attendance records.</p></div><button type="button" onClick={() => loadData()}>Refresh</button></div>
      {error && <p className="error-text">{error}</p>}

      <section className="operations-section">
        <h3>{editingEmployeeId ? "Edit employee" : "Add employee"}</h3>
        <form className="admin-form" onSubmit={submitEmployee}>
          {!editingEmployeeId && (
            <>
              {field(
                "Existing user email",
                employeeForm.userId,
                handleUserChange,
                <>
                  <option value="">Select existing user</option>
                  {eligibleUsers.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.email}
                    </option>
                  ))}
                </>,
                "text"
              )}
              {employeeForm.userId && (
                <>
                  {field(
                    "Name",
                    employeeForm.name,
                    () => {},
                    null,
                    "text",
                    false,
                    true
                  )}
                  {field(
                    "Role",
                    employeeForm.role,
                    () => {},
                    <>
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                      <option value="hr">HR</option>
                    </>,
                    "text",
                    false,
                    true
                  )}
                </>
              )}
            </>
          )}
          {field("Department", employeeForm.department, (value) => setEmployeeForm({ ...employeeForm, department: value }), <><option value="">Select department</option>{data.departments.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</>)}
          {field("Designation", employeeForm.designation, (value) => setEmployeeForm({ ...employeeForm, designation: value }), <><option value="">Select designation</option>{data.designations.map((item) => <option key={item._id} value={item._id}>{item.title}</option>)}</>)}
          {field("Manager", employeeForm.manager, (value) => setEmployeeForm({ ...employeeForm, manager: value }), <><option value="">No manager assigned</option>{managerOptions.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</>, "text", false)}
          {field("Salary", employeeForm.salary, (value) => setEmployeeForm({ ...employeeForm, salary: value }), null, "number")}
          {!editingEmployeeId && field("Joining date", employeeForm.joiningDate, (value) => setEmployeeForm({ ...employeeForm, joiningDate: value }), null, "date", false)}
          {editingEmployeeId && field("Status", employeeForm.status, (value) => setEmployeeForm({ ...employeeForm, status: value }), <><option value="active">Active</option><option value="inactive">Inactive</option></>)}
          <button disabled={actionId === "employee-form"}>{editingEmployeeId ? "Save employee" : "Create employee"}</button>
          {editingEmployeeId && <button type="button" className="secondary-button" onClick={() => { setEditingEmployeeId(null); setEmployeeForm(emptyEmployee); }}>Cancel</button>}
        </form>
        <table className="user-table"><thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Designation</th><th>Manager</th><th>Status</th><th>Action</th></tr></thead><tbody>{data.employees.map((employee) => <tr key={employee._id}><td>{employee.user?.name}<br /><small>{employee.user?.email}</small></td><td>{employee.user?.role}</td><td>{employee.department?.name}</td><td>{employee.designation?.title}</td><td>{employee.manager?.name || "Unassigned"}</td><td>{employee.status}</td><td><button type="button" onClick={() => editEmployee(employee)}>Edit</button><button type="button" className="danger-button" disabled={actionId === `employee-${employee._id}`} onClick={() => deleteEmployee(employee)}>Delete</button></td></tr>)}</tbody></table>
      </section>

      <div className="operations-grid">
        <section className="operations-section"><h3>{editingDepartmentId ? "Edit department" : "Add department"}</h3><form className="admin-form" onSubmit={submitDepartment}>{field("Name", departmentForm.name, (value) => setDepartmentForm({ ...departmentForm, name: value }))}{field("Description", departmentForm.description, (value) => setDepartmentForm({ ...departmentForm, description: value }), null, "text", false)}<button disabled={actionId === "department-form"}>{editingDepartmentId ? "Save" : "Create"}</button>{editingDepartmentId && <button type="button" className="secondary-button" onClick={() => { setEditingDepartmentId(null); setDepartmentForm(emptyDepartment); }}>Cancel</button>}</form><ul className="record-list">{data.departments.map((item) => <li key={item._id}><span><strong>{item.name}</strong><small>{item.description}</small></span><span><button type="button" onClick={() => { setEditingDepartmentId(item._id); setDepartmentForm({ name: item.name, description: item.description || "" }); }}>Edit</button><button type="button" className="danger-button" onClick={() => runAction(`department-${item._id}`, () => api.delete(`/departments/${item._id}`))}>Delete</button></span></li>)}</ul></section>
        <section className="operations-section"><h3>{editingDesignationId ? "Edit designation" : "Add designation"}</h3><form className="admin-form" onSubmit={submitDesignation}>{field("Title", designationForm.title, (value) => setDesignationForm({ ...designationForm, title: value }))}{field("Department", designationForm.department, (value) => setDesignationForm({ ...designationForm, department: value }), <><option value="">Select department</option>{data.departments.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</>)}<button disabled={actionId === "designation-form"}>{editingDesignationId ? "Save" : "Create"}</button>{editingDesignationId && <button type="button" className="secondary-button" onClick={() => { setEditingDesignationId(null); setDesignationForm(emptyDesignation); }}>Cancel</button>}</form><ul className="record-list">{data.designations.map((item) => <li key={item._id}><span><strong>{item.title}</strong><small>{item.department?.name}</small></span><span><button type="button" onClick={() => { setEditingDesignationId(item._id); setDesignationForm({ title: item.title, department: item.department?._id || "" }); }}>Edit</button><button type="button" className="danger-button" onClick={() => runAction(`designation-${item._id}`, () => api.delete(`/designations/${item._id}`))}>Delete</button></span></li>)}</ul></section>
      </div>

      <section className="operations-section"><h3>Tasks</h3><form className="admin-form" onSubmit={submitTask}>{field("Title", taskForm.title, (value) => setTaskForm({ ...taskForm, title: value }))}{field("Description", taskForm.description, (value) => setTaskForm({ ...taskForm, description: value }), null, "text", false)}{field("Assign to", taskForm.assignedTo, (value) => setTaskForm({ ...taskForm, assignedTo: value }), <><option value="">Select user</option>{userOptions.map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}</>)}{field("Due date", taskForm.dueDate, (value) => setTaskForm({ ...taskForm, dueDate: value }), null, "date", false)}<button disabled={actionId === "task-form"}>Create task</button></form><table className="user-table"><thead><tr><th>Task</th><th>Assigned to</th><th>Due date</th><th>Status</th><th>Action</th></tr></thead><tbody>{data.tasks.map((task) => <tr key={task._id}><td>{task.title}</td><td>{task.assignedTo?.name}</td><td>{formatDate(task.dueDate)}</td><td><select value={task.status} disabled={actionId === `task-${task._id}`} onChange={(event) => runAction(`task-${task._id}`, () => api.put(`/tasks/${task._id}/status`, { status: event.target.value }))}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></td><td><button type="button" className="danger-button" onClick={() => runAction(`task-${task._id}`, () => api.delete(`/tasks/${task._id}`))}>Delete</button></td></tr>)}</tbody></table></section>

      <section className="operations-section"><h3>Leave requests</h3><table className="user-table"><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Status</th><th>Action</th></tr></thead><tbody>{data.leaves.map((leave) => <tr key={leave._id}><td>{leave.employee?.name}</td><td>{leave.leaveType}</td><td>{formatDate(leave.startDate)} – {formatDate(leave.endDate)}</td><td>{leave.status}</td><td>{leave.status === "pending" && <><button type="button" onClick={() => runAction(`leave-${leave._id}`, () => api.put(`/leaves/${leave._id}/review`, { status: "approved" }))}>Approve</button><button type="button" className="danger-button" onClick={() => runAction(`leave-${leave._id}`, () => api.put(`/leaves/${leave._id}/review`, { status: "rejected" }))}>Reject</button></>}</td></tr>)}</tbody></table></section>

      <section className="operations-section"><h3>Payroll</h3><form className="admin-form" onSubmit={submitPayroll}>{field("Employee", payrollForm.employee, (value) => setPayrollForm({ ...payrollForm, employee: value }), <><option value="">Select employee</option>{data.employees.map((item) => <option key={item.user?._id} value={item.user?._id}>{item.user?.name}</option>)}</>)}{field("Month", payrollForm.month, (value) => setPayrollForm({ ...payrollForm, month: value }), null, "number")}{field("Year", payrollForm.year, (value) => setPayrollForm({ ...payrollForm, year: value }), null, "number")}{field("Basic salary", payrollForm.basicSalary, (value) => setPayrollForm({ ...payrollForm, basicSalary: value }), null, "number")}{field("Deductions", payrollForm.deductions, (value) => setPayrollForm({ ...payrollForm, deductions: value }), null, "number")}{field("Bonus", payrollForm.bonus, (value) => setPayrollForm({ ...payrollForm, bonus: value }), null, "number")}<button disabled={actionId === "payroll-form"}>Generate payroll</button></form><table className="user-table"><thead><tr><th>Employee</th><th>Period</th><th>Net salary</th><th>Status</th><th>Action</th></tr></thead><tbody>{data.payroll.map((record) => <tr key={record._id}><td>{record.employee?.name}</td><td>{record.month}/{record.year}</td><td>{formatAmount(record.netSalary)}</td><td>{record.status}</td><td>{record.status === "pending" && <button type="button" onClick={() => runAction(`payroll-${record._id}`, () => api.put(`/payroll/${record._id}/pay`))}>Mark paid</button>}</td></tr>)}</tbody></table></section>

      <section className="operations-section"><h3>Attendance</h3><form className="admin-form" onSubmit={submitAttendance}>{field("Employee", attendanceForm.employee, (value) => setAttendanceForm({ ...attendanceForm, employee: value }), <><option value="">Select employee</option>{data.employees.map((item) => <option key={item.user?._id} value={item.user?._id}>{item.user?.name}</option>)}</>)}{field("Date", attendanceForm.date, (value) => setAttendanceForm({ ...attendanceForm, date: value }), null, "date")}{field("Status", attendanceForm.status, (value) => setAttendanceForm({ ...attendanceForm, status: value }), <><option value="present">Present</option><option value="absent">Absent</option><option value="leave">Leave</option><option value="half-day">Half-day</option></>)}<button disabled={actionId === "attendance-form"}>Save attendance</button></form><table className="user-table"><thead><tr><th>Employee</th><th>Date</th><th>Status</th></tr></thead><tbody>{data.attendance.map((record) => <tr key={record._id}><td>{record.employee?.name}</td><td>{formatDate(record.date)}</td><td>{record.status}</td></tr>)}</tbody></table></section>
    </div>
  );
};

export default AdminOperations;
