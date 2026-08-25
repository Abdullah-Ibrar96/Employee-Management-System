import express from "express";
import { getHRDashboardSummary } from "../controllers/hrDashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/summary", protect, authorize("hr"), getHRDashboardSummary);

export default router;
