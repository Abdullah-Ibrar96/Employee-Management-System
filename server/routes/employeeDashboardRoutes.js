import express from "express";
import { getEmployeeDashboardSummary } from "../controllers/employeeDashboardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// No role restriction — every authenticated user has their own personal dashboard.
// Data is scoped to req.user._id inside the controller, not by role.
router.get("/summary", protect, getEmployeeDashboardSummary);

export default router;
