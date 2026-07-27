import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import mongoose from "mongoose";

// @route POST /api/bookings   { eventId, seats }
export const createBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { eventId, seats = 1 } = req.body;
    if (!eventId) return res.status(400).json({ message: "eventId is required" });

    let createdBooking;

    await session.withTransaction(async () => {
      const event = await Event.findById(eventId).session(session);
      if (!event) throw Object.assign(new Error("Event not found"), { statusCode: 404 });
      if (event.status === "cancelled" || event.status === "completed") {
        throw Object.assign(new Error("This event is no longer open for booking"), { statusCode: 400 });
      }

      const existing = await Booking.findOne({
        user: req.user._id,
        event: eventId,
        status: { $in: ["approved", "pending"] },
      }).session(session);
      if (existing) {
        throw Object.assign(new Error("You already have a booking for this event"), { statusCode: 400 });
      }

      const seatsLeft = event.capacity - event.bookedCount;
      if (seats > seatsLeft) {
        throw Object.assign(new Error(`Only ${seatsLeft} seat(s) left for this event`), { statusCode: 400 });
      }

      event.bookedCount += Number(seats);
      await event.save({ session });

      const bookingArr = await Booking.create([{ user: req.user._id, event: eventId, seats }], { session });
      createdBooking = bookingArr[0];
    });

    const populated = await Booking.findById(createdBooking._id).populate("event");
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  } finally {
    session.endSession();
  }
};

// @route GET /api/bookings/my
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({ path: "event", populate: { path: "category", select: "name" } })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/bookings/:id/cancel
export const cancelBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) throw Object.assign(new Error("Booking not found"), { statusCode: 404 });
      if (String(booking.user) !== String(req.user._id) && req.user.role !== "admin") {
        throw Object.assign(new Error("Not authorized to cancel this booking"), { statusCode: 403 });
      }
      if (booking.status === "cancelled") {
        throw Object.assign(new Error("Booking is already cancelled"), { statusCode: 400 });
      }

      const event = await Event.findById(booking.event).session(session);
      if (event) {
        event.bookedCount = Math.max(event.bookedCount - booking.seats, 0);
        await event.save({ session });
      }

      booking.status = "cancelled";
      await booking.save({ session });
    });
    res.json({ message: "Booking cancelled" });
  } catch (err) {
    next(err);
  } finally {
    session.endSession();
  }
};

// ----- Admin -----

// @route GET /api/admin/bookings
export const getAllBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const bookings = await Booking.find(query)
      .populate("user", "name email")
      .populate("event", "title date location")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/bookings/:id/status   { status: "approved" | "rejected" }
export const updateBookingStatus = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
    }

    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) throw Object.assign(new Error("Booking not found"), { statusCode: 404 });

      // If rejecting a booking that was holding seats, release them
      if (status === "rejected" && booking.status !== "rejected") {
        const event = await Event.findById(booking.event).session(session);
        if (event) {
          event.bookedCount = Math.max(event.bookedCount - booking.seats, 0);
          await event.save({ session });
        }
      }

      booking.status = status;
      await booking.save({ session });
    });

    res.json({ message: `Booking ${status}` });
  } catch (err) {
    next(err);
  } finally {
    session.endSession();
  }
};
