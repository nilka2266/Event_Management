import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";

const emptyForm = {
  title: "",
  description: "",
  category: "",
  date: "",
  time: "",
  location: "",
  image: "",
  price: 0,
  capacity: 50,
  status: "upcoming",
};

const AdminEventForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/events/${id}`).then((res) => {
      const e = res.data;
      setForm({
        title: e.title,
        description: e.description,
        category: e.category?._id || e.category,
        date: e.date?.slice(0, 10),
        time: e.time,
        location: e.location,
        image: e.image || "",
        price: e.price,
        capacity: e.capacity,
        status: e.status,
      });
      setLoading(false);
    });
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isEdit) {
        await api.put(`/events/${id}`, form);
      } else {
        await api.post("/events", form);
      }
      navigate("/admin/events");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save event");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h3>{isEdit ? "Edit Event" : "Add New Event"}</h3>
      {error && <div className="form-error">{error}</div>}

      <label>
        Title
        <input type="text" name="title" required value={form.title} onChange={handleChange} />
      </label>

      <label>
        Description
        <textarea name="description" required rows={4} value={form.description} onChange={handleChange} />
      </label>

      <div className="form-row">
        <label>
          Category
          <select name="category" required value={form.category} onChange={handleChange}>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      <div className="form-row">
        <label>
          Date
          <input type="date" name="date" required value={form.date} onChange={handleChange} />
        </label>
        <label>
          Time
          <input type="time" name="time" required value={form.time} onChange={handleChange} />
        </label>
      </div>

      <label>
        Location
        <input type="text" name="location" required value={form.location} onChange={handleChange} />
      </label>

      <label>
        Image URL (optional)
        <input type="url" name="image" value={form.image} onChange={handleChange} placeholder="https://..." />
      </label>

      <div className="form-row">
        <label>
          Price (₹, 0 for free)
          <input type="number" name="price" min={0} value={form.price} onChange={handleChange} />
        </label>
        <label>
          Capacity
          <input type="number" name="capacity" min={1} required value={form.capacity} onChange={handleChange} />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate("/admin/events")}>
          Cancel
        </button>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Saving..." : isEdit ? "Save changes" : "Create event"}
        </button>
      </div>
    </form>
  );
};

export default AdminEventForm;
