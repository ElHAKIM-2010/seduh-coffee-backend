import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { authorizeAdmin } from "../middleware/admin.middleware";
import {
  getTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
} from "../controllers/table.controller";

const router = Router();

// Melihat daftar meja (public, dipakai customer saat dine-in)
router.get("/", getTables);
router.get("/:id", getTableById);

// Khusus admin
router.post("/", authenticate, authorizeAdmin, createTable);
router.put("/:id", authenticate, authorizeAdmin, updateTable);
router.delete("/:id", authenticate, authorizeAdmin, deleteTable);

export default router;
