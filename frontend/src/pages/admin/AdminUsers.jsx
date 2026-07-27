import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleToggleBlock = async (id) => {
    await api.put(`/admin/users/${id}/block`);
    load();
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/admin/users/${target._id}`);
      setTarget(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="panel-header">
        <h3>Users ({users.length})</h3>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone || "—"}</td>
                <td>
                  <span className={`badge badge-${u.isBlocked ? "cancelled" : "approved"}`}>
                    {u.isBlocked ? "Blocked" : "Active"}
                  </span>
                </td>
                <td className="table-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => handleToggleBlock(u._id)}>
                    {u.isBlocked ? "Unblock" : "Block"}
                  </button>
                  <button className="btn btn-danger-ghost btn-sm" onClick={() => setTarget(u)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  No users yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={!!target}
        title="Delete this user?"
        message={`"${target?.name}" will be permanently removed. This can't be undone.`}
        confirmLabel={busy ? "Deleting..." : "Delete user"}
        danger
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
};

export default AdminUsers;
