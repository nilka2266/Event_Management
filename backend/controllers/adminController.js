import User from "../models/User.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";

// @route GET /api/admin/dashboard
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalEvents, totalUsers, totalBookings, upcomingEvents, pendingBookings, cancelledBookings] =
      await Promise.all([
        Event.countDocuments(),
        User.countDocuments({ role: "user" }),
        Booking.countDocuments({ status: { $ne: "cancelled" } }),
        Event.countDocuments({ status: "upcoming" }),
        Booking.countDocuments({ status: "pending" }),
        Booking.countDocuments({ status: "cancelled" }),
      ]);

    const recentBookings = await Booking.find()
      .populate("user", "name email")
      .populate("event", "title")
      .sort({ createdAt: -1 })
      .limit(5);

    const topEvents = await Event.find().sort({ bookedCount: -1 }).limit(5).select("title bookedCount capacity");

    res.json({
      totalEvents,
      totalUsers,
      totalBookings,
      upcomingEvents,
      pendingBookings,
      cancelledBookings,
      recentBookings,
      topEvents,
    });
  } catch (err) {
    next(err);
  }
};
