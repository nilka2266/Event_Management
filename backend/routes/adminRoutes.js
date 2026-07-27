import express from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import { getDashboardStats } from "../controllers/adminController.js";
import { getAllUsers, toggleBlockUser, deleteUser } from "../controllers/userController.js";
import { getAllBookings, updateBookingStatus } from "../controllers/bookingController.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/dashboard", getDashboardStats);

router.get("/users", getAllUsers);
router.put("/users/:id/block", toggleBlockUser);
router.delete("/users/:id", deleteUser);

router.get("/bookings", getAllBookings);
router.put("/bookings/:id/status", updateBookingStatus);

export default router;
