import express from "express";
import {
  createDesignation,
  getDesignations,
  updateDesignation,
  deleteDesignation,
} from "../controllers/designationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, getDesignations);
router.post("/", protect, authorize("admin", "hr"), createDesignation);
router.put("/:id", protect, authorize("admin", "hr"), updateDesignation);
router.delete("/:id", protect, authorize("admin"), deleteDesignation);

export default router;
