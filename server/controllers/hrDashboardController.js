import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import Task from "../models/Task.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import { getHREmployeeSummaryCounts } from "../utils/hrDashboardMetrics.js";
import { getHRReportingData } from "../utils/hrReporting.js";

// @desc    Get all summary cards + widget data for the HR Dashboard
// @route   GET /api/hr-dashboard/summary
// @access  Private/Admin,HR
export const getHRDashboardSummary = async (req, res) => {
  try {
    const startOfToday = new Date(new Date().toDateString());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [employeeSummaryCounts, totalDepartments, attendanceAgg, pendingLeaveRequests, pendingLeaveCount, payrollAgg, departmentBreakdown, totalTasks, completedTasks, reportingData] = await Promise.all([
      getHREmployeeSummaryCounts(),
      Department.countDocuments(),

      // 1. Employee Summary + 2. Attendance Summary (today, grouped by status)
      Attendance.aggregate([
        { $match: { date: { $gte: startOfToday, $lt: endOfToday } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      // 3. Pending Leave Requests — actionable list, most recent first
      Leave.find({ status: "pending" })
        .populate("employee", "name email")
        .sort({ createdAt: -1 })
        .limit(10),
      Leave.countDocuments({ status: "pending" }),

      // 4. Payroll Summary (current month)
      Payroll.aggregate([
        { $match: { month: currentMonth, year: currentYear } },
        { $group: { _id: "$status", count: { $sum: 1 }, totalNet: { $sum: "$netSalary" } } },
      ]),

      // 5. Department Summary — employee count per department
      Employee.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        {
          $lookup: {
            from: "departments",
            localField: "_id",
            foreignField: "_id",
            as: "department",
          },
        },
        { $unwind: "$department" },
        { $project: { _id: 0, name: "$department.name", count: 1 } },
        { $sort: { name: 1 } },
      ]),

      // 6. Reports Overview inputs
      Task.countDocuments(),
      Task.countDocuments({ status: "completed" }),
      getHRReportingData({
        dateStart: startOfToday,
        dateEnd: endOfToday,
        month: currentMonth,
        year: currentYear,
      }),
    ]);

    // Reshape attendance aggregation into a flat object
    const attendanceSummary = { present: 0, absent: 0, leave: 0, "half-day": 0 };
    attendanceAgg.forEach((entry) => {
      attendanceSummary[entry._id] = entry.count;
    });
    const attendanceMarked = Object.values(attendanceSummary).reduce((a, b) => a + b, 0);
    const attendanceRate = attendanceMarked > 0
      ? Math.round((attendanceSummary.present / attendanceMarked) * 100)
      : 0;

    // Reshape payroll aggregation
    const payrollSummary = {
      paid: { count: 0, total: 0 },
      pending: { count: 0, total: 0 },
    };
    payrollAgg.forEach((entry) => {
      payrollSummary[entry._id] = { count: entry.count, total: entry.totalNet };
    });

    const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return res.status(200).json({
      employeeSummary: employeeSummaryCounts,
      attendanceSummary: { ...attendanceSummary, attendanceRate },
      pendingLeaves: {
        count: pendingLeaveCount,
        requests: pendingLeaveRequests,
      },
      payrollSummary,
      departmentSummary: departmentBreakdown,
      reportsOverview: {
        totalDepartments,
        totalTasks,
        completedTasks,
        taskCompletionRate,
        attendanceRate,
        pendingLeaveCount,
        employeeCount: reportingData.employees.length,
        attendanceCount: reportingData.attendance.length,
        payrollCount: reportingData.payroll.length,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
