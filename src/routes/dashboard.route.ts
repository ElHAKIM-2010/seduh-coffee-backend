import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { authorizeAdmin } from "../middleware/admin.middleware";
import {
  getDashboardStats,
  getDashboardSales,
} from "../controllers/dashboard.controller";

const router = Router();

// Endpoint dashboard khusus admin
router.get("/stats", authenticate, authorizeAdmin, getDashboardStats);
router.get("/sales", authenticate, authorizeAdmin, getDashboardSales);

export default router;
