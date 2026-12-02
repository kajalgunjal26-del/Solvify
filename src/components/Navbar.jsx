import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">Solvify</Link>
      {user && (
        <nav>
          <NavLink to="/" end>Problems</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <span className="who">{user.displayName || user.email}</span>
          <button className="btn ghost" onClick={handleLogout}>Log out</button>
        </nav>
      )}
    </header>
  );
}
