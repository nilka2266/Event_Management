import { NavLink, Outlet } from "react-router-dom";

const AdminLayout = () => {
  return (
    <div className="page admin-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Back of House</span>
          <h1>Admin</h1>
        </div>
      </div>

      <div className="admin-shell">
        <nav className="admin-tabs">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? "active" : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/events" className={({ isActive }) => (isActive ? "active" : "")}>
            Events
          </NavLink>
          <NavLink to="/admin/categories" className={({ isActive }) => (isActive ? "active" : "")}>
            Categories
          </NavLink>
          <NavLink to="/admin/bookings" className={({ isActive }) => (isActive ? "active" : "")}>
            Bookings
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => (isActive ? "active" : "")}>
            Users
          </NavLink>
        </nav>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
