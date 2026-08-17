import express from "express";
import { getDashboard } from "../controllers/ownerController.js";
import { verifyToken, isOwner } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", verifyToken, isOwner, getDashboard);

export default router;
