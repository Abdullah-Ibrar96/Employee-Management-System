import Payroll from "../models/Payroll.js";
import User from "../models/User.js";
import logActivity from "../utils/logActivity.js";
import { validateUserReference } from "../utils/referenceValidation.js";

// @desc    Generate a payroll entry for an employee for a given month/year
// @route   POST /api/payroll
// @access  Private/Admin,HR
export const generatePayroll = async (req, res) => {
  try {
    const { employee, month, year, basicSalary, deductions = 0, bonus = 0 } = req.body;
    if (!employee || !month || !year || basicSalary === undefined) {
      return res.status(400).json({ message: "employee, month, year and basicSalary are required" });
    }

    const userValidation = await validateUserReference({
      userId: employee,
      userLookup: () => User.findById(employee),
    });

    if (!userValidation.valid) {
      return res.status(400).json({ message: userValidation.message });
    }

    const netSalary = Number(basicSalary) - Number(deductions) + Number(bonus);

    const payroll = await Payroll.findOneAndUpdate(
      { employee, month, year },
      { basicSalary, deductions, bonus, netSalary },
      { upsert: true, new: true, runValidators: true }
    );

    await logActivity(req.user._id, "generated_payroll", `Generated payroll for ${month}/${year}`);

    return res.status(200).json({ payroll });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get payroll records (own for employees, all for admin/hr)
// @route   GET /api/payroll
// @access  Private
export const getPayroll = async (req, res) => {
  try {
    const filter = ["admin", "hr"].includes(req.user.role) ? {} : { employee: req.user._id };

    const records = await Payroll.find(filter)
      .populate("employee", "name email")
      .sort({ year: -1, month: -1 });

    return res.status(200).json({ count: records.length, records });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Mark a payroll entry as paid
// @route   PUT /api/payroll/:id/pay
// @access  Private/Admin,HR
export const markAsPaid = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) return res.status(404).json({ message: "Payroll record not found" });

    payroll.status = "paid";
    await payroll.save();

    return res.status(200).json({ payroll });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
