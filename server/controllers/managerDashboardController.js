import Employee from "../models/Employee.js";
import Task from "../models/Task.js";
import Leave from "../models/Leave.js";
import Attendance from "../models/Attendance.js";

// @desc    Get all summary cards + widget data for the Manager Dashboard
// @route   GET /api/manager-dashboard/summary
// @access  Private/Admin,Manager
export const getManagerDashboardSummary = async (req, res) => {
  try {
    const managerId = req.user._id;
    const isAdmin = req.user.role === "admin";

    // Team = every Employee profile whose `manager` field points to this user
    const team = await Employee.find(isAdmin ? {} : { manager: managerId })
      .populate("user", "name email role")
      .populate("department", "name")
      .populate("designation", "title");

    const teamUserIds = team.map((member) => member.user._id);

    const startOfToday = new Date(new Date().toDateString());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const [assignedTasks, pendingTeamLeaves, todaysAttendance] = await Promise.all([
      // 3. Tasks for direct reports only
      Task.find(isAdmin ? {} : { assignedTo: { $in: teamUserIds } })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 }),

      // 4. Pending leave requests from team members only
      Leave.find(
        isAdmin
          ? { status: "pending" }
          : { employee: { $in: teamUserIds }, status: "pending" }
      )
        .populate("employee", "name email")
        .sort({ createdAt: -1 }),

      // 5. Today's attendance for team members (used in performance summary)
      Attendance.find({
        ...(isAdmin ? {} : { employee: { $in: teamUserIds } }),
        date: { $gte: startOfToday, $lt: endOfToday },
      }),
    ]);

    // 1. Team Overview
    const teamOverview = {
      totalMembers: team.length,
      active: team.filter((m) => m.status === "active").length,
      inactive: team.filter((m) => m.status === "inactive").length,
    };

    // 2. Team Hierarchy — manager at the top, direct reports underneath
    const teamHierarchy = {
      manager: isAdmin
        ? { name: "Organization", email: "", role: "admin" }
        : { name: req.user.name, email: req.user.email, role: req.user.role },
      reports: team.map((member) => ({
        id: member._id,
        name: member.user?.name,
        email: member.user?.email,
        department: member.department?.name,
        designation: member.designation?.title,
        status: member.status,
      })),
    };

    // 3. Assigned Tasks — grouped by status + full list for the widget
    const taskCounts = { pending: 0, "in-progress": 0, completed: 0 };
    assignedTasks.forEach((t) => {
      taskCounts[t.status] = (taskCounts[t.status] || 0) + 1;
    });

    // 5. Team Performance Summary
    const presentToday = todaysAttendance.filter((a) => a.status === "present").length;
    const attendanceRate = todaysAttendance.length > 0
      ? Math.round((presentToday / todaysAttendance.length) * 100)
      : 0;
    const taskCompletionRate = assignedTasks.length > 0
      ? Math.round((taskCounts.completed / assignedTasks.length) * 100)
      : 0;

    return res.status(200).json({
      scope: isAdmin ? "organization" : "team",
      teamOverview,
      teamHierarchy,
      assignedTasks: {
        counts: taskCounts,
        total: assignedTasks.length,
        recent: assignedTasks.slice(0, 10),
      },
      pendingTeamLeaves: {
        count: pendingTeamLeaves.length,
        requests: pendingTeamLeaves,
      },
      teamPerformance: {
        taskCompletionRate,
        attendanceRate,
        totalTasksAssigned: assignedTasks.length,
        teamSize: team.length,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
