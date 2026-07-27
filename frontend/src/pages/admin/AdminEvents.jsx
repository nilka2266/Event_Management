import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const formatDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/events", { params: { limit: 100 } })
      .then((res) => setEvents(res.data.events))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/events/${target._id}`);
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
        <h3>Events ({events.length})</h3>
        <Link to="/admin/events/new" className="btn btn-primary">
          + Add Event
        </Link>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Seats</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e._id}>
                <td>{e.title}</td>
                <td>{e.category?.name || "—"}</td>
                <td>{formatDate(e.date)}</td>
                <td>
                  {e.bookedCount}/{e.capacity}
                </td>
                <td>
                  <span className={`badge badge-${e.status}`}>{e.status}</span>
                </td>
                <td className="table-actions">
                  <Link to={`/admin/events/${e._id}/edit`} className="btn btn-ghost btn-sm">
                    Edit
                  </Link>
                  <button className="btn btn-danger-ghost btn-sm" onClick={() => setTarget(e)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No events yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={!!target}
        title="Delete this event?"
        message={`"${target?.title}" and its bookings history will remain but the event will be permanently removed. This can't be undone.`}
        confirmLabel={busy ? "Deleting..." : "Delete event"}
        danger
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
};

export default AdminEvents;
