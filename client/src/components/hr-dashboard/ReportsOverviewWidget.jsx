const ReportsOverviewWidget = ({ data }) => (
  <div className="widget-card">
    <h3>Reports Overview</h3>
    <ul className="stat-list">
      <li>Departments <strong>{data.totalDepartments}</strong></li>
      <li>Tasks Completed <strong>{data.completedTasks} / {data.totalTasks}</strong></li>
      <li>Task Completion Rate <strong>{data.taskCompletionRate}%</strong></li>
      <li>Today's Attendance Rate <strong>{data.attendanceRate}%</strong></li>
      <li>Pending Leave Requests <strong>{data.pendingLeaveCount}</strong></li>
    </ul>
  </div>
);

export default ReportsOverviewWidget;
