import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/bookings/my")
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async () => {
    setBusy(true);
    try {
      await api.put(`/bookings/${target._id}/cancel`);
      setTarget(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Your Stubs</span>
          <h1>My Bookings</h1>
        </div>
      </div>

      {bookings.length === 0 && (
        <div className="empty-state">
          <p>No bookings yet.</p>
          <Link to="/events" className="btn btn-primary">
            Browse events
          </Link>
        </div>
      )}

      <div className="bookings-list">
        {bookings.map((b) => (
          <div className="booking-item" key={b._id}>
            <div className="ticket-perf ticket-perf-vertical" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>
            <div className="booking-item-info">
              <span className="stub-label">{b.event?.category?.name || "Event"}</span>
              <h3>{b.event?.title || "Event removed"}</h3>
              {b.event && (
                <div className="ticket-meta">
                  <span>{formatDate(b.event.date)}</span>
                  <span>&middot;</span>
                  <span>{b.event.time}</span>
                  <span>&middot;</span>
                  <span>{b.event.location}</span>
                </div>
              )}
              <div className="ticket-meta">Seats: {b.seats}</div>
            </div>
            <div className="booking-item-actions">
              <span className={`badge badge-${b.status}`}>{b.status}</span>
              {b.status !== "cancelled" && (
                <button className="btn btn-danger-ghost" onClick={() => setTarget(b)}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={!!target}
        title="Cancel this booking?"
        message={`This will release your seat(s) for "${target?.event?.title}".`}
        confirmLabel={busy ? "Cancelling..." : "Cancel booking"}
        danger
        onConfirm={handleCancel}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
};

export default MyBookings;
