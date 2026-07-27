import Event from "../models/Event.js";

// @route GET /api/events
// Supports: ?search=&category=&status=&from=&to=&sort=&page=&limit=
export const getEvents = async (req, res, next) => {
  try {
    const { search, category, status, from, to, sort, page = 1, limit = 9 } = req.query;
    const query = {};

    if (search) {
      query.$text = { $search: search };
    }
    if (category) query.category = category;
    if (status) query.status = status;
    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to) query.date.$lte = new Date(to);
    }

    const sortMap = {
      date_asc: { date: 1 },
      date_desc: { date: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };
    const sortOption = sortMap[sort] || { date: 1 };

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.max(parseInt(limit) || 9, 1);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate("category", "name")
        .sort(sortOption)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Event.countDocuments(query),
    ]);

    res.json({
      events,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/events/:id
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate("category", "name");
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/events (admin)
export const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, date, time, location, image, price, capacity, status } = req.body;
    if (!title || !description || !category || !date || !time || !location || !capacity) {
      return res.status(400).json({ message: "Missing required event fields" });
    }
    const event = await Event.create({
      title,
      description,
      category,
      date,
      time,
      location,
      image,
      price: price || 0,
      capacity,
      status: status || "upcoming",
      createdBy: req.user._id,
    });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/events/:id (admin)
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const fields = ["title", "description", "category", "date", "time", "location", "image", "price", "capacity", "status"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) event[f] = req.body[f];
    });

    await event.save();
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/events/:id (admin)
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    await event.deleteOne();
    res.json({ message: "Event deleted" });
  } catch (err) {
    next(err);
  }
};
