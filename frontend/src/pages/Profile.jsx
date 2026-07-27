import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const payload = { name: form.name, email: form.email, phone: form.phone };
      if (form.password) payload.password = form.password;
      const { data } = await api.put("/users/profile", payload);
      setUser({ ...user, ...data });
      setMessage("Profile updated.");
      setForm({ ...form, password: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Account</span>
          <h1>My Profile</h1>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        {message && <div className="form-note">{message}</div>}
        {error && <div className="form-error">{error}</div>}

        <label>
          Full name
          <input type="text" name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Phone
          <input type="tel" name="phone" value={form.phone} onChange={handleChange} />
        </label>
        <label>
          New password (leave blank to keep current)
          <input type="password" name="password" value={form.password} onChange={handleChange} minLength={6} placeholder="••••••••" />
        </label>

        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
