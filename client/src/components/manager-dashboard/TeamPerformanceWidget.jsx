const TeamPerformanceWidget = ({ data }) => (
  <div className="widget-card">
    <h3>Team Performance Summary</h3>
    <ul className="stat-list">
      <li>Team Size <strong>{data.teamSize}</strong></li>
      <li>Tasks Assigned <strong>{data.totalTasksAssigned}</strong></li>
      <li>Task Completion Rate <strong>{data.taskCompletionRate}%</strong></li>
      <li>Today's Attendance Rate <strong>{data.attendanceRate}%</strong></li>
    </ul>
  </div>
);

export default TeamPerformanceWidget;
