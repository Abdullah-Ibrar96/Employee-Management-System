import { useEffect, useState } from "react";
import api from "../api/axios";

const emptyDepartment = { name: "", description: "" };
const emptyDesignation = { title: "", department: "" };

const HRPeopleManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [departmentForm, setDepartmentForm] = useState(emptyDepartment);
  const [designationForm, setDesignationForm] = useState(emptyDesignation);
  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [editingDesignationId, setEditingDesignationId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [{ data: departmentsData }, { data: designationsData }] = await Promise.all([
        api.get("/departments"),
        api.get("/designations"),
      ]);
      setDepartments(departmentsData.departments || []);
      setDesignations(designationsData.designations || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load people management data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const runAction = async (id, request) => {
    try {
      setActionId(id);
      await request();
      await loadData();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Action failed.");
    } finally {
      setActionId(null);
    }
  };

  const submitDepartment = async (event) => {
    event.preventDefault();
    await runAction("department-form", () => editingDepartmentId
      ? api.put(`/departments/${editingDepartmentId}`, departmentForm)
      : api.post("/departments", departmentForm));
    setDepartmentForm(emptyDepartment);
    setEditingDepartmentId(null);
  };

  const submitDesignation = async (event) => {
    event.preventDefault();
    await runAction("designation-form", () => editingDesignationId
      ? api.put(`/designations/${editingDesignationId}`, designationForm)
      : api.post("/designations", designationForm));
    setDesignationForm(emptyDesignation);
    setEditingDesignationId(null);
  };

  if (loading) {
    return <p className="center-text">Loading people management...</p>;
  }

  return (
    <div className="page-container wide-page">
      <h2>People Management</h2>
      <p>Manage departments and designations for HR operations.</p>

      {error && <p className="error-text">{error}</p>}

      <div className="operations-grid">
        <section className="operations-section">
          <h3>{editingDepartmentId ? "Edit department" : "Add department"}</h3>
          <form className="admin-form" onSubmit={submitDepartment}>
            <label>
              Name
              <input
                type="text"
                value={departmentForm.name}
                onChange={(event) => setDepartmentForm({ ...departmentForm, name: event.target.value })}
                required
              />
            </label>
            <label>
              Description
              <input
                type="text"
                value={departmentForm.description}
                onChange={(event) => setDepartmentForm({ ...departmentForm, description: event.target.value })}
              />
            </label>
            <button disabled={actionId === "department-form"}>
              {editingDepartmentId ? "Save department" : "Create department"}
            </button>
            {editingDepartmentId && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setEditingDepartmentId(null);
                  setDepartmentForm(emptyDepartment);
                }}
              >
                Cancel
              </button>
            )}
          </form>

          <ul className="record-list">
            {departments.map((department) => (
              <li key={department._id}>
                <span>
                  <strong>{department.name}</strong>
                  <small>{department.description || "No description"}</small>
                </span>
                <span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDepartmentId(department._id);
                      setDepartmentForm({ name: department.name, description: department.description || "" });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => runAction(`department-${department._id}`, () => api.delete(`/departments/${department._id}`))}
                  >
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="operations-section">
          <h3>{editingDesignationId ? "Edit designation" : "Add designation"}</h3>
          <form className="admin-form" onSubmit={submitDesignation}>
            <label>
              Title
              <input
                type="text"
                value={designationForm.title}
                onChange={(event) => setDesignationForm({ ...designationForm, title: event.target.value })}
                required
              />
            </label>
            <label>
              Department
              <select
                value={designationForm.department}
                onChange={(event) => setDesignationForm({ ...designationForm, department: event.target.value })}
                required
              >
                <option value="">Select department</option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>{department.name}</option>
                ))}
              </select>
            </label>
            <button disabled={actionId === "designation-form"}>
              {editingDesignationId ? "Save designation" : "Create designation"}
            </button>
            {editingDesignationId && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setEditingDesignationId(null);
                  setDesignationForm(emptyDesignation);
                }}
              >
                Cancel
              </button>
            )}
          </form>

          <ul className="record-list">
            {designations.map((designation) => (
              <li key={designation._id}>
                <span>
                  <strong>{designation.title}</strong>
                  <small>{designation.department?.name || "No department"}</small>
                </span>
                <span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDesignationId(designation._id);
                      setDesignationForm({ title: designation.title, department: designation.department?._id || "" });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => runAction(`designation-${designation._id}`, () => api.delete(`/designations/${designation._id}`))}
                  >
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default HRPeopleManagement;
