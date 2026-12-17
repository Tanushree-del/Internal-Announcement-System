export function ErrorState({ message, onRetry }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "2rem" }}>
      <p className="alert-error" style={{ display: "inline-block" }}>
        {message || "Something went wrong"}
      </p>
      {onRetry && (
        <div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
