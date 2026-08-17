import express from "express";

import { addUser, addStore, dashboardStats, getUsers, getStores, getUserDetails } from "../controllers/adminController.js";

import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add-user", verifyToken, isAdmin, addUser);

router.post("/add-store", verifyToken, isAdmin, addStore);

router.get("/dashboard", verifyToken, isAdmin, dashboardStats);

router.get("/users", verifyToken, isAdmin, getUsers);

router.get("/stores", verifyToken, isAdmin, getStores);

router.get("/users/:id", verifyToken, isAdmin, getUserDetails);

export default router;