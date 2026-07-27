import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";

const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get("/admin/bookings", { params: filter ? { status: filter } : {} })
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  const handleStatus = async (id, status) => {
    setBusyId(id);
    try {
      await api.put(`/admin/bookings/${id}/status`, { status });
      load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="panel-header">
        <h3>All Bookings ({bookings.length})</h3>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Event</th>
              <th>Date</th>
              <th>Seats</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>
                  {b.user?.name}
                  <div className="muted small">{b.user?.email}</div>
                </td>
                <td>{b.event?.title || "Event removed"}</td>
                <td>{formatDate(b.event?.date)}</td>
                <td>{b.seats}</td>
                <td>
                  <span className={`badge badge-${b.status}`}>{b.status}</span>
                </td>
                <td className="table-actions">
                  {b.status === "pending" && (
                    <>
                      <button className="btn btn-sm btn-primary" disabled={busyId === b._id} onClick={() => handleStatus(b._id, "approved")}>
                        Approve
                      </button>
                      <button className="btn btn-sm btn-danger-ghost" disabled={busyId === b._id} onClick={() => handleStatus(b._id, "rejected")}>
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Note: bookings are auto-approved by default. Use this queue if you switch your booking flow to require manual approval.
      </p>
    </div>
  );
};

export default AdminBookings;
