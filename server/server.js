import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import designationRoutes from "./routes/designationRoutes.js";
import employeeDashboardRoutes from "./routes/employeeDashboardRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import hrDashboardRoutes from "./routes/hrDashboardRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import managerDashboardRoutes from "./routes/managerDashboardRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // allows the httpOnly cookie to be sent/received
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/designations", designationRoutes);
app.use("/api/employee-dashboard", employeeDashboardRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/hr-dashboard", hrDashboardRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/manager-dashboard", managerDashboardRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.json({ message: "MERN Auth & RBAC API is running" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler (catches anything thrown outside try/catch)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
