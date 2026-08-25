export const getHRWorkflowLinks = (role) => {
  if (role !== "hr") {
    return [];
  }

  return [
    { to: "/hr/operations", label: "HR Operations" },
    { to: "/hr/people", label: "People" },
    { to: "/hr/leaves", label: "Leave Review" },
  ];
};
