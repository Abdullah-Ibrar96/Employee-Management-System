const EmployeeAttendanceWidget = ({ data }) => (
  <div className="widget-card">
    <h3>Attendance Summary (This Month)</h3>
    {data.markedDays === 0 ? (
      <p className="muted-text">No attendance recorded yet this month.</p>
    ) : (
      <>
        <ul className="stat-list">
          <li><span className="dot dot-green" /> Present <strong>{data.present}</strong></li>
          <li><span className="dot dot-red" /> Absent <strong>{data.absent}</strong></li>
          <li><span className="dot dot-yellow" /> Leave <strong>{data.leave}</strong></li>
          <li><span className="dot dot-gray" /> Half-day <strong>{data["half-day"]}</strong></li>
        </ul>
        <p className="muted-text" style={{ marginTop: 10 }}>
          Attendance rate: <strong>{data.attendanceRate}%</strong>
        </p>
      </>
    )}
  </div>
);

export default EmployeeAttendanceWidget;
