import express from "express";
import {
  register,
  login,
  getAllUsers,
  logout,
  getMe
} from "../../controllers/v1/auth.controllers.js";
import {
  validateRegister,
  validateLogin,
} from "../../middlewares/auth.middlewares.js";
import authenticateToken from "../../middlewares/token.middlewares.js";

const router = express.Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
};

router.get("/getAllUsers", authenticateToken, isAdmin, getAllUsers);

router.post('/logout', logout);
router.get('/me', authenticateToken, getMe);

export default router;
