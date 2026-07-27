import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
      navigate("/events", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <span className="auth-eyebrow">First Row, Center</span>
        <h1>Create your account</h1>
        <p className="auth-sub">Join to start booking events.</p>

        {error && <div className="form-error">{error}</div>}

        <label>
          Full name
          <input type="text" name="name" required value={form.name} onChange={handleChange} placeholder="Jordan Lee" />
        </label>
        <label>
          Email
          <input type="email" name="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
        </label>
        <label>
          Phone (optional)
          <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
        </label>
        <label>
          Password
          <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} placeholder="At least 6 characters" />
        </label>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Creating account..." : "Sign up"}
        </button>

        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
