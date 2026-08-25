import express from "express";
import {
  createDepartment,
  getDepartments,
  updateDepartment,
  deleteDepartment,
} from "../controllers/departmentController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, getDepartments);
router.post("/", protect, authorize("admin", "hr"), createDepartment);
router.put("/:id", protect, authorize("admin", "hr"), updateDepartment);
router.delete("/:id", protect, authorize("admin"), deleteDepartment);

export default router;
