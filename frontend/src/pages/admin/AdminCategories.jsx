import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return;
    try {
      await api.post("/categories", { name });
      setName("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add category");
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    try {
      await api.delete(`/categories/${target._id}`);
      setTarget(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete category");
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="panel-header">
        <h3>Categories ({categories.length})</h3>
      </div>

      <form className="inline-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="New category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn btn-primary">Add</button>
      </form>
      {error && <div className="form-error">{error}</div>}

      <ul className="chip-list">
        {categories.map((c) => (
          <li key={c._id} className="chip">
            {c.name}
            <button aria-label={`Delete ${c.name}`} onClick={() => setTarget(c)}>
              ×
            </button>
          </li>
        ))}
        {categories.length === 0 && <p className="muted">No categories yet.</p>}
      </ul>

      <ConfirmModal
        open={!!target}
        title="Delete this category?"
        message={`"${target?.name}" will be removed. Categories in use by an event can't be deleted.`}
        confirmLabel={busy ? "Deleting..." : "Delete category"}
        danger
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
};

export default AdminCategories;
