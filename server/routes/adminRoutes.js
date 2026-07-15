import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import {
  getAnalytics,
  getAllFirDrafts,
  getAllUsers,
  getDashboardStats,
  deleteFirDraft,
  deleteUser,
  updateUserRole,
  setUserActive,
} from "../controllers/adminController.js";


const router = Router();

router.get("/dashboard", authMiddleware, adminMiddleware, getDashboardStats);

router.get("/users", authMiddleware, adminMiddleware, getAllUsers);
router.put("/users/:id/role", authMiddleware, adminMiddleware, updateUserRole);
router.put("/users/:id/active", authMiddleware, adminMiddleware, setUserActive);
router.delete("/users/:id", authMiddleware, adminMiddleware, deleteUser);


router.get("/firs", authMiddleware, adminMiddleware, getAllFirDrafts);
router.delete("/firs/:id", authMiddleware, adminMiddleware, deleteFirDraft);

router.get("/analytics", authMiddleware, adminMiddleware, getAnalytics);

export default router;

