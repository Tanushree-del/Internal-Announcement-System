import { Link } from "react-router-dom";
import { adminApi } from "../../api/endpoints";
import { useApi } from "../../hooks/useApi";
import { Spinner } from "../../components/Spinner";
import { ErrorState } from "../../components/ErrorState";

export function AdminDashboardPage() {
  const { data: stats, loading, error, reload } = useApi(() => adminApi.getDashboard(), []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Admin Overview</h2>
          <p className="muted">System summary and quick management actions</p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <Link to="/admin/announcements" className="btn btn-primary btn-sm">
            + Manage Announcements
          </Link>
          <Link to="/admin/users" className="btn btn-secondary btn-sm">
            Manage Users
          </Link>
        </div>
      </div>

      {loading && <Spinner />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.activeAnnouncements ?? 0}</div>
            <div className="stat-label">Active Announcements</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalAnnouncements ?? 0}</div>
            <div className="stat-label">Total Announcements</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.employeeCount ?? 0}</div>
            <div className="stat-label">Employees</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.adminCount ?? 0}</div>
            <div className="stat-label">Admins</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalUsers ?? 0}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
      )}
    </div>
  );
}
