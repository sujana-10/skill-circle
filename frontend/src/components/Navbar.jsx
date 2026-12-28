import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">Skill Circle</Link>
      <div className="nav-links">
        <Link to="/browse">Browse</Link>
        {user ? (
          <>
            <Link to="/recommended">For you</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/sessions">Sessions</Link>
            <Link to="/credits">Credits</Link>
            {user.role === "ADMIN" && <Link to="/admin/disputes">Admin</Link>}
            <span className="nav-user">Hi, {user.name}</span>
            <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;