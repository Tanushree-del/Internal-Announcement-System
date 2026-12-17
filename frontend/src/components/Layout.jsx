import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { isAdmin } from "../utils/permissions";
import { RoleBadge } from "./Badges";

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const admin = isAdmin(user);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="nav-links">
          <span className="nav-brand">Announcement Portal</span>
          <NavLink to="/announcements" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Active Notices
          </NavLink>
          {admin && (
            <>
              <NavLink to="/admin" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                Admin Dashboard
              </NavLink>
              <NavLink to="/admin/announcements" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                Manage Announcements
              </NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                Users
              </NavLink>
            </>
          )}
        </div>

        <div className="nav-user">
          <span className="muted">{user?.email}</span>
          {user?.roles?.map((r) => (
            <RoleBadge key={r} role={r} />
          ))}
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
