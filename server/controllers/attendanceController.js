import Attendance from "../models/Attendance.js";
import User from "../models/User.js";
import logActivity from "../utils/logActivity.js";
import { validateUserReference } from "../utils/referenceValidation.js";

// @desc    Mark attendance for an employee (one record per employee per day)
// @route   POST /api/attendance
// @access  Private/Admin,HR,Manager
export const markAttendance = async (req, res) => {
  try {
    const { employee, date, status } = req.body;
    if (!employee || !status) {
      return res.status(400).json({ message: "Employee and status are required" });
    }

    const userValidation = await validateUserReference({
      userId: employee,
      userLookup: () => User.findById(employee),
    });

    if (!userValidation.valid) {
      return res.status(400).json({ message: userValidation.message });
    }

    const day = date ? new Date(new Date(date).toDateString()) : new Date(new Date().toDateString());

    const record = await Attendance.findOneAndUpdate(
      { employee, date: day },
      { status },
      { upsert: true, new: true, runValidators: true }
    );

    await logActivity(req.user._id, "marked_attendance", `Marked attendance as "${status}"`);

    return res.status(200).json({ record });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get attendance records (optionally filtered by employee or date range)
// @route   GET /api/attendance
// @access  Private
export const getAttendance = async (req, res) => {
  try {
    const { employee, from, to } = req.query;
    const filter = {};

    // Employees can only see their own records; managers/hr/admin can see all or filter
    if (!["admin", "hr", "manager"].includes(req.user.role)) {
      filter.employee = req.user._id;
    } else if (employee) {
      filter.employee = employee;
    }

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const records = await Attendance.find(filter)
      .populate("employee", "name email")
      .sort({ date: -1 });

    return res.status(200).json({ count: records.length, records });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
