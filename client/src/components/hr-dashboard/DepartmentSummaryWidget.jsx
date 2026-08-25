const DepartmentSummaryWidget = ({ departments }) => (
  <div className="widget-card">
    <h3>Department Summary</h3>
    {departments.length === 0 ? (
      <p className="muted-text">No departments yet.</p>
    ) : (
      <ul className="stat-list">
        {departments.map((d) => (
          <li key={d.name}>
            {d.name} <strong>{d.count}</strong>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default DepartmentSummaryWidget;
