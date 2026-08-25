export const validateDepartmentDesignationLink = async ({
  departmentId,
  designationId,
  departmentLookup,
  designationLookup,
}) => {
  if (!departmentId || !designationId) {
    return { valid: false, message: "Department and designation are required." };
  }

  const department = await departmentLookup();
  if (!department) {
    return { valid: false, message: "Department not found." };
  }

  const designation = await designationLookup();
  if (!designation) {
    return { valid: false, message: "Designation not found." };
  }

  if (designation.department?.toString() !== department._id.toString()) {
    return { valid: false, message: "Designation does not belong to the selected department." };
  }

  return { valid: true };
};

export const validateUserReference = async ({ userId, userLookup }) => {
  if (!userId) {
    return { valid: false, message: "User reference is required." };
  }

  const user = await userLookup();
  if (!user) {
    return { valid: false, message: "User not found." };
  }

  return { valid: true, user };
};
