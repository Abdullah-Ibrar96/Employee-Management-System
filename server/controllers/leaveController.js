import Leave from "../models/Leave.js";
import logActivity from "../utils/logActivity.js";
import { getDirectReportUserIds, isDirectReport } from "../utils/teamAccess.js";

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private
export const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    if (!leaveType || !startDate || !endDate) {
      return res.status(400).json({ message: "leaveType, startDate and endDate are required" });
    }

    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ message: "Start date must be before end date" });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason,
    });

    await logActivity(req.user._id, "applied_leave", `Applied for ${leaveType} leave`);

    return res.status(201).json({ leave });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get leave requests (all for admin/hr, own and team requests for managers, own for employees)
// @route   GET /api/leaves
// @access  Private
export const getLeaves = async (req, res) => {
  try {
    let filter = { employee: req.user._id };
    if (["admin", "hr"].includes(req.user.role)) {
      filter = {};
    } else if (req.user.role === "manager") {
      const teamUserIds = await getDirectReportUserIds(req.user._id);
      filter = { employee: { $in: [...teamUserIds, req.user._id] } };
    }

    const leaves = await Leave.find(filter)
      .populate("employee", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: leaves.length, leaves });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Approve or reject a leave request
// @route   PUT /api/leaves/:id/review
// @access  Private/Admin,HR,Manager
export const reviewLeave = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave request not found" });

    if (req.user.role === "manager") {
      const managesEmployee = await isDirectReport(req.user._id, leave.employee);
      if (!managesEmployee) {
        return res.status(403).json({ message: "Managers can only review leave requests from their direct reports" });
      }
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    await leave.save();

    await logActivity(req.user._id, "reviewed_leave", `${status === "approved" ? "Approved" : "Rejected"} a leave request`);

    return res.status(200).json({ leave });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
