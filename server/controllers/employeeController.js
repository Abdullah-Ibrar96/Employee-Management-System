import User from "../models/User.js";
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import Task from "../models/Task.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Attendance from "../models/Attendance.js";
import Activity from "../models/Activity.js";
import Department from "../models/Department.js";
import Designation from "../models/Designation.js";
import logActivity from "../utils/logActivity.js";
import { validateDepartmentDesignationLink } from "../utils/referenceValidation.js";

// @desc    Create a new employee (creates both the User account and Employee profile)
// @route   POST /api/employees
// @access  Private/Admin,HR
export const createEmployee = async (req, res) => {
  let createdUser = null;

  try {
    const { userId, name, email, password, role, department, designation, manager, salary, joiningDate } = req.body;

    if (!department || !designation || salary === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!userId && (!name || !email || !password)) {
      return res.status(400).json({ message: "Missing required user selection or registration details" });
    }

    const organizationValidation = await validateDepartmentDesignationLink({
      departmentId: department,
      designationId: designation,
      departmentLookup: () => Department.findById(department),
      designationLookup: () => Designation.findById(designation),
    });

    if (!organizationValidation.valid) {
      return res.status(400).json({ message: organizationValidation.message });
    }

    let user;

    if (userId) {
      user = await User.findById(userId);
      if (!user) {
        return res.status(400).json({ message: "Selected user not found" });
      }
    } else {
      const newUserRole = role || "employee";
      if (!["employee", "manager", "hr"].includes(newUserRole)) {
        return res.status(400).json({ message: "New employee users must have an employee, manager, or hr role" });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ message: "Email is already registered" });
      }

      user = await User.create({ name, email, password, role: newUserRole });
      createdUser = user;
    }

    if (user.role === "admin") {
      return res.status(400).json({ message: "Cannot create an employee profile for an admin user" });
    }

    const existingProfile = await Employee.findOne({ user: user._id });
    if (existingProfile) {
      return res.status(400).json({ message: "Selected user already has an employee profile" });
    }

    if (manager) {
      const managerUser = await User.findById(manager);
      if (!managerUser || managerUser.role !== "manager") {
        return res.status(400).json({ message: "Manager must be an active user with the manager role" });
      }
    }

    const employee = await Employee.create({
      user: user._id,
      department,
      designation,
      manager: manager || null,
      salary,
      joiningDate: joiningDate || Date.now(),
    });

    await logActivity(req.user._id, "created_employee", `Added new ${user.role} "${user.name}"`);

    return res.status(201).json({
      message: "Employee created successfully",
      employee: { ...employee.toObject(), user: user.toSafeObject() },
    });
  } catch (error) {
    // User and employee creation are separate writes. Remove a newly-created
    // account if its employee profile could not be created, so it is not left
    // in an unusable state.
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all employees with profile details
// @route   GET /api/employees
// @access  Private/Admin,HR,Manager
export const getEmployees = async (req, res) => {
  try {
    const filter = req.user.role === "manager" ? { manager: req.user._id } : {};
    const employees = await Employee.find(filter)
      .populate("user", "name email role lastLogin")
      .populate("department", "name")
      .populate("designation", "title")
      .populate("manager", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: employees.length, employees });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get a single employee profile
// @route   GET /api/employees/:id
// @access  Private/Admin,HR,Manager
export const getEmployeeById = async (req, res) => {
  try {
    const filter = req.user.role === "manager"
      ? { _id: req.params.id, manager: req.user._id }
      : { _id: req.params.id };
    const employee = await Employee.findOne(filter)
      .populate("user", "name email role lastLogin")
      .populate("department", "name")
      .populate("designation", "title")
      .populate("manager", "name email");

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    return res.status(200).json({ employee });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update employee profile (department, designation, salary, status)
// @route   PUT /api/employees/:id
// @access  Private/Admin,HR
export const updateEmployee = async (req, res) => {
  try {
    const { department, designation, manager, salary, status } = req.body;
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    if (department || designation) {
      const organizationValidation = await validateDepartmentDesignationLink({
        departmentId: department || employee.department,
        designationId: designation || employee.designation,
        departmentLookup: () => Department.findById(department || employee.department),
        designationLookup: () => Designation.findById(designation || employee.designation),
      });

      if (!organizationValidation.valid) {
        return res.status(400).json({ message: organizationValidation.message });
      }
    }

    if (department) employee.department = department;
    if (designation) employee.designation = designation;
    if (manager !== undefined) {
      if (manager && manager.toString() === employee.user.toString()) {
        return res.status(400).json({ message: "An employee cannot be their own manager" });
      }

      if (manager) {
        const managerUser = await User.findById(manager);
        if (!managerUser || managerUser.role !== "manager") {
          return res.status(400).json({ message: "Manager must be an active user with the manager role" });
        }
      }

      employee.manager = manager || null;
    }
    if (salary !== undefined) employee.salary = salary;
    if (status) employee.status = status;
    await employee.save();

    return res.status(200).json({ message: "Employee updated", employee });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete an employee and the records that cannot exist without their account
// @route   DELETE /api/employees/:id
// @access  Private/Admin
export const deleteEmployee = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let employeeFound = true;

    await session.withTransaction(async () => {
      const employee = await Employee.findById(req.params.id).session(session);
      if (!employee) {
        employeeFound = false;
        return;
      }

      const userId = employee.user;

      // All changes use the same session. If any operation fails, MongoDB
      // aborts the transaction and leaves every related record untouched.
      await Task.deleteMany(
        { $or: [{ assignedTo: userId }, { assignedBy: userId }] },
        { session }
      );
      await Leave.deleteMany({ employee: userId }, { session });
      await Payroll.deleteMany({ employee: userId }, { session });
      await Attendance.deleteMany({ employee: userId }, { session });
      await Activity.deleteMany({ user: userId }, { session });
      await Employee.updateMany(
        { manager: userId },
        { $set: { manager: null } },
        { session }
      );
      await Leave.updateMany(
        { reviewedBy: userId },
        { $set: { reviewedBy: null } },
        { session }
      );
      await User.findByIdAndDelete(userId, { session });
      await employee.deleteOne({ session });
    });

    if (!employeeFound) {
      return res.status(404).json({ message: "Employee not found" });
    }

    return res.status(200).json({ message: "Employee and related records deleted" });
  } catch (error) {
    if (error.message.includes("Transaction numbers are only allowed")) {
      return res.status(503).json({
        message: "Employee deletion requires MongoDB transactions. Use MongoDB Atlas or a local replica set.",
      });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  } finally {
    await session.endSession();
  }
};
