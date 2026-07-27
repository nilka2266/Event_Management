import User from "../models/User.js";
import bcrypt from "bcryptjs";

// @route GET /api/users/profile
export const getProfile = async (req, res) => {
  res.json(req.user);
};

// @route PUT /api/users/profile
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name ?? user.name;
    user.phone = req.body.phone ?? user.phone;
    if (req.body.email && req.body.email !== user.email) {
      const taken = await User.findOne({ email: req.body.email });
      if (taken) return res.status(400).json({ message: "Email already in use" });
      user.email = req.body.email;
    }
    if (req.body.password) {
      user.password = req.body.password; // hashed by pre-save hook
    }

    const updated = await user.save();
    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
      role: updated.role,
    });
  } catch (err) {
    next(err);
  }
};

// ----- Admin: manage users -----

// @route GET /api/admin/users
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: "user" }).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/users/:id/block
export const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ _id: user._id, isBlocked: user.isBlocked });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/admin/users/:id
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await user.deleteOne();
    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
};
