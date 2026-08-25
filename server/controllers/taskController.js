import Task from "../models/Task.js";
import User from "../models/User.js";
import logActivity from "../utils/logActivity.js";
import { validateUserReference } from "../utils/referenceValidation.js";
import { getDirectReportUserIds, isDirectReport } from "../utils/teamAccess.js";

// @desc    Create and assign a task
// @route   POST /api/tasks
// @access  Private/Admin,HR,Manager
export const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate } = req.body;
    if (!title || !assignedTo) {
      return res.status(400).json({ message: "Title and assignedTo are required" });
    }

    const userValidation = await validateUserReference({
      userId: assignedTo,
      userLookup: () => User.findById(assignedTo),
    });

    if (!userValidation.valid) {
      return res.status(400).json({ message: userValidation.message });
    }

    if (req.user.role === "manager") {
      const canAssignToUser = await isDirectReport(req.user._id, assignedTo);
      if (!canAssignToUser) {
        return res.status(403).json({ message: "Managers can only assign tasks to their direct reports" });
      }
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user._id,
      dueDate,
    });

    await logActivity(req.user._id, "created_task", `Assigned task "${title}"`);

    return res.status(201).json({ task });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get tasks (all for admin/hr, team and own tasks for managers, own tasks for employees)
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res) => {
  try {
    let filter = { assignedTo: req.user._id };
    if (["admin", "hr"].includes(req.user.role)) {
      filter = {};
    } else if (req.user.role === "manager") {
      const teamUserIds = await getDirectReportUserIds(req.user._id);
      filter = { assignedTo: { $in: [...teamUserIds, req.user._id] } };
    }

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: tasks.length, tasks });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update task status
// @route   PUT /api/tasks/:id/status
// @access  Private (assignee, admin/hr, or the assignee's manager)
export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isOwner = task.assignedTo.toString() === req.user._id.toString();
    const isAdminOrHR = ["admin", "hr"].includes(req.user.role);
    const managesAssignee = req.user.role === "manager"
      && await isDirectReport(req.user._id, task.assignedTo);
    if (!isOwner && !isAdminOrHR && !managesAssignee) {
      return res.status(403).json({ message: "Not authorized to update this task" });
    }

    task.status = status;
    await task.save();

    await logActivity(req.user._id, "updated_task", `Marked task "${task.title}" as ${status}`);

    return res.status(200).json({ task });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private/Admin,HR,Manager
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isOwner = task.assignedTo.toString() === req.user._id.toString();
    const isAdminOrHR = ["admin", "hr"].includes(req.user.role);
    const managesAssignee = req.user.role === "manager"
      && await isDirectReport(req.user._id, task.assignedTo);
    if (!isOwner && !isAdminOrHR && !managesAssignee) {
      return res.status(403).json({ message: "Not authorized to delete this task" });
    }

    await task.deleteOne();
    return res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
