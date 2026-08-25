const STAFF_ROLES = ["employee", "manager", "hr"];

export const validateRoleAssignment = ({ role, existingEmployeeProfile }) => {
  if (!STAFF_ROLES.includes(role)) {
    return { allowed: true };
  }

  if (existingEmployeeProfile) {
    return { allowed: true };
  }

  return {
    allowed: false,
    message: "Staff roles must be linked to an employee profile with department, designation, and salary information.",
  };
};
