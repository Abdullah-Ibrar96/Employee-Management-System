const dashboardRoutes = {
  admin: '/admin/dashboard',
  hr: '/hr/dashboard',
  manager: '/manager/dashboard',
  employee: '/employee/dashboard',
};

export const getDashboardPathForRole = (role) => dashboardRoutes[role] || '/dashboard';

export default dashboardRoutes;
