import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then((res) => setStats(res.data));
  }, []);

  if (!stats) return <Loader />;

  const cards = [
    { label: "Total Events", value: stats.totalEvents },
    { label: "Total Users", value: stats.totalUsers },
    { label: "Total Bookings", value: stats.totalBookings },
    { label: "Upcoming Events", value: stats.upcomingEvents },
    { label: "Pending Approvals", value: stats.pendingBookings },
    { label: "Cancelled Bookings", value: stats.cancelledBookings },
  ];

  return (
    <div>
      <div className="stat-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <span className="stat-value">{c.value}</span>
            <span className="stat-label">{c.label}</span>
          </div>
        ))}
      </div>

      <div className="dash-columns">
        <div className="dash-panel">
          <h3>Recent Bookings</h3>
          {stats.recentBookings.length === 0 && <p className="muted">No bookings yet.</p>}
          <ul className="simple-list">
            {stats.recentBookings.map((b) => (
              <li key={b._id}>
                <span>{b.user?.name || "Unknown"}</span>
                <span className="muted">{b.event?.title || "—"}</span>
                <span className={`badge badge-${b.status}`}>{b.status}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="dash-panel">
          <h3>Top Events by Bookings</h3>
          {stats.topEvents.length === 0 && <p className="muted">No events yet.</p>}
          <ul className="simple-list">
            {stats.topEvents.map((e) => (
              <li key={e._id}>
                <span>{e.title}</span>
                <span className="muted">
                  {e.bookedCount}/{e.capacity} seats
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
