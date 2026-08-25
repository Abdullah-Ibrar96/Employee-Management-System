import Department from "../models/Department.js";
import Designation from "../models/Designation.js";
import Employee from "../models/Employee.js";
import logActivity from "../utils/logActivity.js";
import { validateDepartmentDesignationLink } from "../utils/referenceValidation.js";

export const createDesignation = async (req, res) => {
  try {
    const { title, department } = req.body;
    if (!title || !department) {
      return res.status(400).json({ message: "Title and department are required" });
    }

    const departmentExists = await Department.findById(department);
    if (!departmentExists) {
      return res.status(400).json({ message: "Department not found." });
    }

    const designation = await Designation.create({ title, department });
    await logActivity(req.user._id, "created_designation", `Created designation "${designation.title}"`);

    return res.status(201).json({ designation });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getDesignations = async (req, res) => {
  try {
    const designations = await Designation.find().populate("department", "name").sort({ title: 1 });
    return res.status(200).json({ count: designations.length, designations });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateDesignation = async (req, res) => {
  try {
    const { title, department } = req.body;
    const designation = await Designation.findById(req.params.id);
    if (!designation) return res.status(404).json({ message: "Designation not found" });

    if (title) designation.title = title;
    if (department) {
      const validation = await validateDepartmentDesignationLink({
        departmentId: department,
        designationId: designation._id,
        departmentLookup: () => Department.findById(department),
        designationLookup: () => Designation.findById(designation._id),
      });

      if (!validation.valid) {
        return res.status(400).json({ message: validation.message });
      }

      designation.department = department;
    }
    await designation.save();

    return res.status(200).json({ designation });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const deleteDesignation = async (req, res) => {
  try {
    const designation = await Designation.findById(req.params.id);
    if (!designation) return res.status(404).json({ message: "Designation not found" });

    const employeeCount = await Employee.countDocuments({ designation: designation._id });
    if (employeeCount) {
      return res.status(409).json({
        message: `Cannot delete this designation while ${employeeCount} employee profile(s) still use it. Reassign those employees first.`,
      });
    }

    await designation.deleteOne();
    return res.status(200).json({ message: "Designation deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
