import Employee from "../models/Employee.js";

// A manager's team is defined by Employee profiles that reference that
// manager's User id. Keep this lookup server-side so client-supplied ids
// cannot expand a manager's scope.
export const getDirectReportUserIds = async (managerId) => {
  return Employee.find({ manager: managerId }).distinct("user");
};

export const isDirectReport = async (managerId, userId) => {
  return Boolean(await Employee.exists({ manager: managerId, user: userId }));
};
