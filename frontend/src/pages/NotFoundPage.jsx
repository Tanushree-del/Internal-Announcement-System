import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="card" style={{ textAlign: "center", padding: "3rem", maxWidth: "480px", margin: "3rem auto" }}>
      <h2>404 — Page Not Found</h2>
      <p className="muted" style={{ margin: "0.75rem 0 1.25rem" }}>
        The page you requested does not exist.
      </p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </div>
  );
}
