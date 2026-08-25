import User from "../models/User.js";
import Department from "../models/Department.js";
import Designation from "../models/Designation.js";
import Task from "../models/Task.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Activity from "../models/Activity.js";

// @desc    Get all summary cards + widget data for the Admin Dashboard
// @route   GET /api/dashboard/summary
// @access  Private/Admin,HR,Manager
export const getDashboardSummary = async (req, res) => {
  try {
    const startOfToday = new Date(new Date().toDateString());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [
      totalEmployees,
      totalHR,
      totalManagers,
      totalDepartments,
      totalDesignations,
      totalTasks,
      pendingTasks,
      completedTasks,
      attendanceAgg,
      leaveAgg,
      payrollAgg,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments({ role: "employee" }),
      User.countDocuments({ role: "hr" }),
      User.countDocuments({ role: "manager" }),
      Department.countDocuments(),
      Designation.countDocuments(),
      Task.countDocuments(),
      Task.countDocuments({ status: "pending" }),
      Task.countDocuments({ status: "completed" }),

      // Today's attendance grouped by status
      Attendance.aggregate([
        { $match: { date: { $gte: startOfToday, $lt: endOfToday } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      // All-time leave requests grouped by status
      Leave.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),

      // Current month payroll totals
      Payroll.aggregate([
        { $match: { month: currentMonth, year: currentYear } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            totalNet: { $sum: "$netSalary" },
          },
        },
      ]),

      // Last 10 activity log entries
      Activity.find().populate("user", "name role").sort({ createdAt: -1 }).limit(10),
    ]);

    // Reshape aggregation arrays into flat, chart-friendly objects
    const attendanceSummary = { present: 0, absent: 0, leave: 0, "half-day": 0 };
    attendanceAgg.forEach((entry) => {
      attendanceSummary[entry._id] = entry.count;
    });

    const leaveSummary = { pending: 0, approved: 0, rejected: 0 };
    leaveAgg.forEach((entry) => {
      leaveSummary[entry._id] = entry.count;
    });

    const payrollSummary = {
      paid: { count: 0, total: 0 },
      pending: { count: 0, total: 0 },
    };
    payrollAgg.forEach((entry) => {
      payrollSummary[entry._id] = { count: entry.count, total: entry.totalNet };
    });

    return res.status(200).json({
      cards: {
        totalEmployees,
        totalHR,
        totalManagers,
        totalDepartments,
        totalDesignations,
        totalTasks,
        pendingTasks,
        completedTasks,
      },
      attendanceSummary,
      leaveSummary,
      payrollSummary,
      recentActivities,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
