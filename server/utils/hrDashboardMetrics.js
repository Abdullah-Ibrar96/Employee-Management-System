import Employee from "../models/Employee.js";

export const getHREmployeeSummaryCounts = async ({
  countEmployees = () => Employee.countDocuments(),
  countActiveEmployees = () => Employee.countDocuments({ status: "active" }),
  countInactiveEmployees = () => Employee.countDocuments({ status: "inactive" }),
} = {}) => {
  const [total, active, inactive] = await Promise.all([
    countEmployees(),
    countActiveEmployees(),
    countInactiveEmployees(),
  ]);

  return {
    total,
    active,
    inactive,
  };
};
