import express from "express";
import { createTask, getTasks, updateTaskStatus, deleteTask } from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, getTasks); // managers are scoped to their direct reports
router.post("/", protect, authorize("admin", "hr", "manager"), createTask);
router.put("/:id/status", protect, updateTaskStatus); // ownership checked inside controller
router.delete("/:id", protect, authorize("admin", "hr", "manager"), deleteTask);

export default router;
