import User from "../models/User.js";
import Employee from "../models/Employee.js";
import { validateRoleAssignment } from "../utils/roleProfileConsistency.js";

const ALLOWED_ROLES = ["employee", "manager", "hr", "admin"];

// @desc    Get all users (admin only) — demonstrates RBAC in action
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const [users, employeeProfiles] = await Promise.all([
      User.find().select("-password").lean(),
      Employee.find()
        .select("user status department designation manager")
        .populate("department", "name")
        .populate("designation", "title")
        .populate("manager", "name")
        .lean(),
    ]);

    const profileByUserId = new Map(
      employeeProfiles.map((profile) => [profile.user.toString(), profile])
    );
    const usersWithProfiles = users.map((user) => ({
      ...user,
      employeeProfile: profileByUserId.get(user._id.toString()) || null,
    }));

    return res.status(200).json({ count: users.length, users: usersWithProfiles });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a user's role (admin only)
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: `Role must be one of: ${ALLOWED_ROLES.join(", ")}`,
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isChangingOwnRole = user._id.toString() === req.user._id.toString();
    if (isChangingOwnRole && role !== "admin") {
      return res.status(400).json({
        message: "You cannot remove your own admin access.",
      });
    }

    const isDemotingAdmin = user.role === "admin" && role !== "admin";
    if (isDemotingAdmin) {
      const adminCount = await User.countDocuments({ role: "admin" });
      if (adminCount <= 1) {
        return res.status(400).json({
          message: "At least one admin account must remain.",
        });
      }
    }

    const existingEmployeeProfile = await Employee.findOne({ user: user._id });
    const roleValidation = validateRoleAssignment({
      role,
      existingEmployeeProfile,
    });

    if (!roleValidation.allowed) {
      return res.status(400).json({ message: roleValidation.message });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({ message: "Role updated", user: user.toSafeObject() });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
