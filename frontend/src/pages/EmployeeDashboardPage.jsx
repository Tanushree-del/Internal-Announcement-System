import { announcementsApi } from "../api/endpoints";
import { useApi } from "../hooks/useApi";
import { Spinner } from "../components/Spinner";
import { ErrorState } from "../components/ErrorState";
import { formatDate, formatDateTime } from "../utils/format";

export function EmployeeDashboardPage() {
  const { data: announcements, loading, error, reload } = useApi(
    () => announcementsApi.getActive(),
    []
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Active Announcements</h2>
          <p className="muted">Showing current, non-expired company notices</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <Spinner />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && announcements?.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "2.5rem" }}>
          <p className="muted">No active announcements available right now.</p>
        </div>
      )}

      {!loading && !error && announcements?.length > 0 && (
        <div className="grid-cards">
          {announcements.map((item) => (
            <article key={item.id} className="card">
              <div className="page-header" style={{ marginBottom: "0.5rem" }}>
                <h3 style={{ fontSize: "1.08rem" }}>{item.title}</h3>
                <span className="badge badge-active">Valid till {formatDate(item.expiryDate)}</span>
              </div>
              <p style={{ marginBottom: "1rem", whiteSpace: "pre-line" }}>{item.description}</p>
              <div className="muted" style={{ fontSize: "0.8rem" }}>
                Posted by {item.createdBy} • {formatDateTime(item.createdAt)}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
