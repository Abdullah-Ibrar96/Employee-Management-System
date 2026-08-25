import Department from "../models/Department.js";
import Employee from "../models/Employee.js";
import Designation from "../models/Designation.js";
import logActivity from "../utils/logActivity.js";

export const createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Department name is required" });

    const exists = await Department.findOne({ name });
    if (exists) return res.status(409).json({ message: "Department already exists" });

    const department = await Department.create({ name, description });
    await logActivity(req.user._id, "created_department", `Created department "${department.name}"`);

    return res.status(201).json({ department });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    return res.status(200).json({ count: departments.length, departments });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ message: "Department not found" });

    if (name) department.name = name;
    if (description !== undefined) department.description = description;
    await department.save();

    return res.status(200).json({ department });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ message: "Department not found" });

    const [employeeCount, designationCount] = await Promise.all([
      Employee.countDocuments({ department: department._id }),
      Designation.countDocuments({ department: department._id }),
    ]);

    if (employeeCount || designationCount) {
      return res.status(409).json({
        message: `Cannot delete this department while ${employeeCount} employee profile(s) and ${designationCount} designation(s) still use it. Reassign or delete those records first.`,
      });
    }

    await department.deleteOne();
    return res.status(200).json({ message: "Department deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
