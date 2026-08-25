import express from "express";
import { applyLeave, getLeaves, reviewLeave } from "../controllers/leaveController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, getLeaves);
router.post("/", protect, applyLeave); // any logged-in user can apply
router.put("/:id/review", protect, authorize("admin", "hr", "manager"), reviewLeave);

export default router;
