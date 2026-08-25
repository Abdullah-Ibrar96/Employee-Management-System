import express from "express";
import { generatePayroll, getPayroll, markAsPaid } from "../controllers/payrollController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, getPayroll);
router.post("/", protect, authorize("admin", "hr"), generatePayroll);
router.put("/:id/pay", protect, authorize("admin", "hr"), markAsPaid);

export default router;
