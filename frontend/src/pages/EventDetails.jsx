import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import Loader from "../components/Loader.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

const EventDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seats, setSeats] = useState(1);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get(`/events/${id}`)
      .then((res) => setEvent(res.data))
      .catch(() => setError("Event not found"))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleBook = async () => {
    if (!user) {
      navigate("/login", { state: { from: `/events/${id}` } });
      return;
    }
    setBooking(true);
    setMessage("");
    try {
      await api.post("/bookings", { eventId: id, seats });
      setMessage("You're booked! Check My Bookings for details.");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader />;
  if (error || !event) return <div className="page"><div className="empty-state"><p>{error || "Event not found"}</p></div></div>;

  const seatsLeft = event.seatsLeft ?? Math.max(event.capacity - event.bookedCount, 0);
  const soldOut = seatsLeft <= 0;
  const closed = ["completed", "cancelled"].includes(event.status);

  return (
    <div className="page event-detail-page">
      <div className="event-detail-grid">
        <div className="event-detail-main">
          <span className="eyebrow">{event.category?.name || "Event"}</span>
          <h1>{event.title}</h1>
          <div className="event-detail-meta">
            <span>{formatDate(event.date)}</span>
            <span>&middot;</span>
            <span>{event.time}</span>
            <span>&middot;</span>
            <span>{event.location}</span>
          </div>
          <p className="event-detail-desc">{event.description}</p>
        </div>

        <aside className="booking-card">
          <div className="ticket-perf ticket-perf-vertical" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className="booking-card-inner">
            <span className="stub-label">Price</span>
            <span className="booking-price">{event.price > 0 ? `₹${event.price}` : "Free"}</span>
            <div className="booking-row">
              <span>Status</span>
              <span className={`badge badge-${event.status}`}>{event.status}</span>
            </div>
            <div className="booking-row">
              <span>Seats left</span>
              <span>{soldOut ? "Sold out" : seatsLeft}</span>
            </div>

            {!soldOut && !closed && (
              <label className="seats-input">
                Seats
                <input
                  type="number"
                  min={1}
                  max={seatsLeft}
                  value={seats}
                  onChange={(e) => setSeats(Math.max(1, Math.min(seatsLeft, Number(e.target.value))))}
                />
              </label>
            )}

            {message && <div className="form-note">{message}</div>}

            <button className="btn btn-primary btn-block" disabled={soldOut || closed || booking} onClick={handleBook}>
              {closed ? "Registration closed" : soldOut ? "Sold out" : booking ? "Booking..." : "Book this event"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default EventDetails;
