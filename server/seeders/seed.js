// Populates the database with demo data so the Admin Dashboard has
// something to display right away. Run with: npm run seed
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Designation from "../models/Designation.js";
import Employee from "../models/Employee.js";
import Task from "../models/Task.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Activity from "../models/Activity.js";

dotenv.config();

const run = async () => {
  await connectDB();
  console.log("Clearing existing demo collections...");

  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Designation.deleteMany({}),
    Employee.deleteMany({}),
    Task.deleteMany({}),
    Attendance.deleteMany({}),
    Leave.deleteMany({}),
    Payroll.deleteMany({}),
    Activity.deleteMany({}),
  ]);

  console.log("Creating users...");
  const admin = await User.create({ name: "Ayesha Khan", email: "admin@demo.com", password: "password123", role: "admin" });
  const hr = await User.create({ name: "Bilal Ahmed", email: "hr@demo.com", password: "password123", role: "hr" });
  const manager = await User.create({ name: "Sara Malik", email: "manager@demo.com", password: "password123", role: "manager" });
  const emp1 = await User.create({ name: "Usman Tariq", email: "usman@demo.com", password: "password123", role: "employee" });
  const emp2 = await User.create({ name: "Fatima Noor", email: "fatima@demo.com", password: "password123", role: "employee" });
  const emp3 = await User.create({ name: "Hamza Iqbal", email: "hamza@demo.com", password: "password123", role: "employee" });

  console.log("Creating departments & designations...");
  const engineering = await Department.create({ name: "Engineering", description: "Builds the product" });
  const salesDept = await Department.create({ name: "Sales", description: "Drives revenue" });
  const hrDept = await Department.create({ name: "Human Resources", description: "People operations" });

  const devDesignation = await Designation.create({ title: "Software Developer", department: engineering._id });
  const salesDesignation = await Designation.create({ title: "Sales Executive", department: salesDept._id });
  const hrDesignation = await Designation.create({ title: "HR Executive", department: hrDept._id });

  console.log("Creating employee profiles...");
  await Employee.create({ user: emp1._id, department: engineering._id, designation: devDesignation._id, salary: 90000 });
  await Employee.create({ user: emp2._id, department: salesDept._id, designation: salesDesignation._id, salary: 70000 });
  await Employee.create({ user: emp3._id, department: engineering._id, designation: devDesignation._id, salary: 85000 });
  await Employee.create({ user: hr._id, department: hrDept._id, designation: hrDesignation._id, salary: 80000 });

  console.log("Creating tasks...");
  await Task.create({ title: "Fix login bug", assignedTo: emp1._id, assignedBy: manager._id, status: "completed" });
  await Task.create({ title: "Design new landing page", assignedTo: emp3._id, assignedBy: manager._id, status: "in-progress" });
  await Task.create({ title: "Prepare Q3 sales report", assignedTo: emp2._id, assignedBy: manager._id, status: "pending" });
  await Task.create({ title: "Onboard new hires", assignedTo: hr._id, assignedBy: admin._id, status: "pending" });

  console.log("Creating attendance for today...");
  const today = new Date(new Date().toDateString());
  await Attendance.create({ employee: emp1._id, date: today, status: "present" });
  await Attendance.create({ employee: emp2._id, date: today, status: "present" });
  await Attendance.create({ employee: emp3._id, date: today, status: "absent" });
  await Attendance.create({ employee: hr._id, date: today, status: "leave" });

  console.log("Creating leave requests...");
  await Leave.create({ employee: emp1._id, leaveType: "casual", startDate: new Date(), endDate: new Date(), status: "pending" });
  await Leave.create({ employee: emp2._id, leaveType: "sick", startDate: new Date(), endDate: new Date(), status: "approved", reviewedBy: manager._id });
  await Leave.create({ employee: emp3._id, leaveType: "annual", startDate: new Date(), endDate: new Date(), status: "rejected", reviewedBy: manager._id });

  console.log("Creating payroll records...");
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  await Payroll.create({ employee: emp1._id, month, year, basicSalary: 90000, deductions: 2000, bonus: 0, netSalary: 88000, status: "paid" });
  await Payroll.create({ employee: emp2._id, month, year, basicSalary: 70000, deductions: 1000, bonus: 5000, netSalary: 74000, status: "pending" });
  await Payroll.create({ employee: emp3._id, month, year, basicSalary: 85000, deductions: 1500, bonus: 0, netSalary: 83500, status: "pending" });

  console.log("Creating activity log...");
  await Activity.create({ user: manager._id, action: "created_task", description: 'Assigned task "Fix login bug"' });
  await Activity.create({ user: emp1._id, action: "updated_task", description: 'Marked task "Fix login bug" as completed' });
  await Activity.create({ user: emp2._id, action: "applied_leave", description: "Applied for sick leave" });
  await Activity.create({ user: manager._id, action: "reviewed_leave", description: "Approved a leave request" });
  await Activity.create({ user: hr._id, action: "generated_payroll", description: `Generated payroll for ${month}/${year}` });

  console.log("\nSeed complete. Demo logins (all use password: password123):");
  console.log("  admin@demo.com   (admin)");
  console.log("  hr@demo.com      (hr)");
  console.log("  manager@demo.com (manager)");
  console.log("  usman@demo.com   (employee)");

  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
