import Category from "../models/Category.js";
import Event from "../models/Event.js";

// @route GET /api/categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/categories (admin)
export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Category name is required" });

    const exists = await Category.findOne({ name: name.trim() });
    if (exists) return res.status(400).json({ message: "Category already exists" });

    const category = await Category.create({ name: name.trim(), description });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/categories/:id (admin)
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    category.name = req.body.name ?? category.name;
    category.description = req.body.description ?? category.description;
    await category.save();
    res.json(category);
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/categories/:id (admin)
export const deleteCategory = async (req, res, next) => {
  try {
    const inUse = await Event.findOne({ category: req.params.id });
    if (inUse) {
      return res.status(400).json({ message: "Cannot delete a category that has events assigned to it" });
    }
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    await category.deleteOne();
    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};
