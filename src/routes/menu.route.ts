import { Router } from "express";

import {
  getMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
} from "../controllers/menu.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorizeAdmin } from "../middleware/admin.middleware";

const router = Router();

// Melihat menu
router.get("/", getMenus);
router.get("/:id", getMenuById);

// Khusus admin
router.post("/", authenticate, authorizeAdmin, createMenu);
router.put("/:id", authenticate, authorizeAdmin, updateMenu);
router.delete("/:id", authenticate, authorizeAdmin, deleteMenu);

export default router;
