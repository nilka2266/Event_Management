import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <Link to="/events" className="brand">
        <span className="brand-mark">EV</span>
        <span className="brand-text">Eventra</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/events" className={({ isActive }) => (isActive ? "active" : "")}>
          Events
        </NavLink>
        {user && (
          <NavLink to="/my-bookings" className={({ isActive }) => (isActive ? "active" : "")}>
            My Bookings
          </NavLink>
        )}
        {user && (
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
            Profile
          </NavLink>
        )}
        {user?.role === "admin" && (
          <NavLink to="/admin" className={({ isActive }) => (isActive ? "active" : "")}>
            Admin
          </NavLink>
        )}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary">
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
