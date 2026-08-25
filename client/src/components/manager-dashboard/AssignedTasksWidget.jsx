const AssignedTasksWidget = ({ data }) => (
  <div className="widget-card wide-widget">
    <h3>Assigned Tasks ({data.total})</h3>

    <ul className="stat-list">
      <li><span className="dot dot-yellow" /> Pending <strong>{data.counts.pending}</strong></li>
      <li><span className="dot dot-gray" /> In Progress <strong>{data.counts["in-progress"]}</strong></li>
      <li><span className="dot dot-green" /> Completed <strong>{data.counts.completed}</strong></li>
    </ul>

    {data.recent.length === 0 ? (
      <p className="muted-text">No tasks assigned yet.</p>
    ) : (
      <ul className="activity-list">
        {data.recent.map((t) => (
          <li key={t._id}>
            <span className="activity-desc">
              <strong>{t.title}</strong> — assigned to {t.assignedTo?.name || "unknown"}
            </span>
            <span className={`status-badge status-${t.status}`}>{t.status}</span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default AssignedTasksWidget;
