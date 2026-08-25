import express from "express";
import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin", "hr", "manager"), getEmployees);
router.get("/:id", protect, authorize("admin", "hr", "manager"), getEmployeeById);
router.post("/", protect, authorize("admin", "hr"), createEmployee);
router.put("/:id", protect, authorize("admin", "hr"), updateEmployee);
router.delete("/:id", protect, authorize("admin"), deleteEmployee);

export default router;
