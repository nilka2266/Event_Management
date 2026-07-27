import { Link } from "react-router-dom";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const EventCard = ({ event }) => {
  const seatsLeft = event.seatsLeft ?? Math.max(event.capacity - event.bookedCount, 0);
  const soldOut = seatsLeft <= 0;

  return (
    <Link to={`/events/${event._id}`} className="ticket-card">
      <div className="ticket-main">
        <span className="ticket-category">{event.category?.name || "Event"}</span>
        <h3 className="ticket-title">{event.title}</h3>
        <div className="ticket-meta">
          <span>{formatDate(event.date)}</span>
          <span>&middot;</span>
          <span>{event.time}</span>
        </div>
        <div className="ticket-meta ticket-location">{event.location}</div>
      </div>

      <div className="ticket-perf" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>

      <div className="ticket-stub">
        <span className="stub-label">{soldOut ? "Sold" : "Price"}</span>
        <span className="stub-value">{soldOut ? "OUT" : event.price > 0 ? `₹${event.price}` : "Free"}</span>
        <span className="stub-seats">{soldOut ? "—" : `${seatsLeft} left`}</span>
      </div>
    </Link>
  );
};

export default EventCard;
