import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    seats: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "approved", // auto-approved by default; admin can flip a system to "pending" via approval flow
    },
    bookedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, event: 1 });

export default mongoose.model("Booking", bookingSchema);
