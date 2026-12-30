import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// 24x24 line drawings for the navigation links
const icons = {
  browse: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
  forYou: "M12 3l2.7 5.6 6 .9-4.4 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.3 9.5l6-.9z",
  dashboard: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  sessions: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  credits: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  admin: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
};

function NavItem({ to, icon, children }) {
  return (
    <NavLink to={to}>
      <span className="nav-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={icons[icon]} />
        </svg>
      </span>
      {children}
    </NavLink>
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [compact, setCompact] = useState(false);

  // Shrink to a slim bar once the page is scrolled. The two different limits
  // stop it flickering when the height change moves the scroll position.
  useEffect(() => {
    function onScroll() {
      setCompact((was) => window.scrollY > (was ? 10 : 100));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className={compact ? "navbar compact" : "navbar"}>
      <div className="navbar-inner">
        <Link to="/" className="brand">Skill Circle</Link>
        <div className="nav-links">
          {user && <NavItem to="/dashboard" icon="dashboard">Dashboard</NavItem>}
          <NavItem to="/browse" icon="browse">Browse</NavItem>
          {user && (
            <>
              <NavItem to="/recommended" icon="forYou">For you</NavItem>
              <NavItem to="/sessions" icon="sessions">Sessions</NavItem>
              <NavItem to="/credits" icon="credits">Credits</NavItem>
              {user.role === "ADMIN" && (
                <NavItem to="/admin/disputes" icon="admin">Admin</NavItem>
              )}
            </>
          )}
        </div>
        <div className="nav-account">
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button className="btn btn-accent btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link to="/register" className="btn btn-accent btn-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
