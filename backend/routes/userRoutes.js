import express from "express";
import { getStores, rateStore, updatePassword } from "../controllers/userController.js";
import { verifyToken, isUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stores", verifyToken, isUser, getStores);
router.post("/rate", verifyToken, isUser, rateStore);
router.post("/update-password", verifyToken, updatePassword);

export default router;
