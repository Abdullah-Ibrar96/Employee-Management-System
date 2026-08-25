import Employee from "../models/Employee.js";
import Task from "../models/Task.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";

// @desc    Get all summary cards + widget data for the logged-in user's
//          own Employee Dashboard. Every query is scoped to req.user._id —
//          an employee can only ever see their own data.
// @route   GET /api/employee-dashboard/summary
// @access  Private (any authenticated user)
export const getEmployeeDashboardSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [myTasks, monthAttendance, myLeaves, myPayrollHistory, profile] = await Promise.all([
      // 1. Assigned Tasks
      Task.find({ assignedTo: userId }).populate("assignedBy", "name").sort({ createdAt: -1 }),

      // 2. Attendance Summary — this calendar month
      Attendance.find({ employee: userId, date: { $gte: startOfMonth, $lt: endOfMonth } }),

      // 3. Leave Status — full history, most recent first
      Leave.find({ employee: userId }).sort({ createdAt: -1 }),

      // 4. Payroll Summary — last 6 months, most recent first
      Payroll.find({ employee: userId }).sort({ year: -1, month: -1 }).limit(6),

      // 5. Personal Profile — Employee profile fields (department, designation, etc.)
      Employee.findOne({ user: userId })
        .populate("department", "name")
        .populate("designation", "title")
        .populate("manager", "name email"),
    ]);

    // 1. Task counts
    const taskCounts = { pending: 0, "in-progress": 0, completed: 0 };
    myTasks.forEach((t) => {
      taskCounts[t.status] = (taskCounts[t.status] || 0) + 1;
    });

    // 2. Attendance counts + rate for the current month
    const attendanceCounts = { present: 0, absent: 0, leave: 0, "half-day": 0 };
    monthAttendance.forEach((a) => {
      attendanceCounts[a.status] = (attendanceCounts[a.status] || 0) + 1;
    });
    const markedDays = monthAttendance.length;
    const attendanceRate = markedDays > 0
      ? Math.round((attendanceCounts.present / markedDays) * 100)
      : 0;

    // 3. Leave counts
    const leaveCounts = { pending: 0, approved: 0, rejected: 0 };
    myLeaves.forEach((l) => {
      leaveCounts[l.status] = (leaveCounts[l.status] || 0) + 1;
    });

    // 4. Current month payroll (if generated yet)
    const currentPayroll = myPayrollHistory.find(
      (p) => p.month === currentMonth && p.year === currentYear
    ) || null;

    return res.status(200).json({
      assignedTasks: {
        counts: taskCounts,
        total: myTasks.length,
        recent: myTasks.slice(0, 10),
      },
      attendanceSummary: {
        ...attendanceCounts,
        markedDays,
        attendanceRate,
      },
      leaveStatus: {
        counts: leaveCounts,
        total: myLeaves.length,
        recent: myLeaves.slice(0, 10),
      },
      payrollSummary: {
        current: currentPayroll,
        history: myPayrollHistory,
      },
      personalProfile: {
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        department: profile?.department?.name || "Not assigned",
        designation: profile?.designation?.title || "Not assigned",
        manager: profile?.manager?.name || "Not assigned",
        joiningDate: profile?.joiningDate || null,
        status: profile?.status || "N/A",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
