import { useEffect, useState } from "react";
import api from "../api/axios.js";
import EventCard from "../components/EventCard.jsx";
import Loader from "../components/Loader.jsx";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ search: "", category: "", sort: "date_asc" });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { ...filters, page };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);

    api
      .get("/events", { params })
      .then((res) => {
        setEvents(res.data.events);
        setPages(res.data.pages);
        setError("");
      })
      .catch(() => setError("Could not load events. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [filters, page]);

  const handleFilterChange = (e) => {
    setPage(1);
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="page events-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Now Showing</span>
          <h1>Upcoming Events</h1>
        </div>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          name="search"
          placeholder="Search events, venues, topics..."
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select name="category" value={filters.category} onChange={handleFilterChange}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select name="sort" value={filters.sort} onChange={handleFilterChange}>
          <option value="date_asc">Date: soonest first</option>
          <option value="date_desc">Date: latest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>

      {loading && <Loader />}
      {error && <div className="form-error">{error}</div>}

      {!loading && !error && events.length === 0 && (
        <div className="empty-state">
          <p>No events match your search. Try clearing a filter.</p>
        </div>
      )}

      <div className="ticket-grid">
        {events.map((ev) => (
          <EventCard key={ev._id} event={ev} />
        ))}
      </div>

      {pages > 1 && (
        <div className="pagination">
          <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Events;
