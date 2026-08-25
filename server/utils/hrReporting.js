import Employee from "../models/Employee.js";
import Attendance from "../models/Attendance.js";
import Payroll from "../models/Payroll.js";

export const getHRReportingData = async ({
  dateStart,
  dateEnd,
  month,
  year,
  employeeLookup,
  attendanceLookup,
  payrollLookup,
}) => {
  const employeeProfiles = employeeLookup
    ? await employeeLookup()
    : await Employee.find()
        .populate("user", "name email role")
        .populate("department", "name")
        .populate("designation", "title")
        .lean();

  const attendanceQuery = {};
  if (dateStart && dateEnd) {
    attendanceQuery.date = { $gte: dateStart, $lte: dateEnd };
  }

  const payrollQuery = {};
  if (month && year) {
    payrollQuery.month = month;
    payrollQuery.year = year;
  }

  const [attendanceRecords, payrollRecords] = await Promise.all([
    attendanceLookup
      ? attendanceLookup(attendanceQuery)
      : Attendance.find(attendanceQuery).populate("employee", "name email").lean(),
    payrollLookup
      ? payrollLookup(payrollQuery)
      : Payroll.find(payrollQuery).populate("employee", "name email").lean(),
  ]);

  const employeeByUserId = new Map(employeeProfiles.map((profile) => [profile.user?._id?.toString(), profile]));

  const attendanceWithProfiles = attendanceRecords.map((record) => ({
    ...record,
    employeeProfile: employeeByUserId.get(record.employee?._id?.toString()) || null,
  }));

  const payrollWithProfiles = payrollRecords.map((record) => ({
    ...record,
    employeeProfile: employeeByUserId.get(record.employee?._id?.toString()) || null,
  }));

  return {
    employees: employeeProfiles,
    attendance: attendanceWithProfiles,
    payroll: payrollWithProfiles,
  };
};
