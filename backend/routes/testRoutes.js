import express from "express";

import { verifyToken, isAdmin,isOwner, isUser } from "../middleware/authMiddleware.js";

const router = express.Router();

//admin
router.get("/admin", verifyToken, isAdmin, (req, res) => {
    res.json({Message: "Welcome Admin"});
});

//user
router.get("/user", verifyToken, isUser, (req, res) => {
    res.json({Message: "Welcome User"});
});

//owner
router.get("/owner", verifyToken, isOwner, (req, res) => {
    res.json({Message: "Welcome Owner"});
});

export default router;