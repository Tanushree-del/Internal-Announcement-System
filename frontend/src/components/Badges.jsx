export function RoleBadge({ role }) {
  const cls = role === "ADMIN" ? "badge badge-admin" : "badge badge-employee";
  return <span className={cls}>{role}</span>;
}

export function AnnouncementStatusBadge({ active, expired }) {
  if (expired) {
    return <span className="badge badge-expired">Expired</span>;
  }
  if (!active) {
    return <span className="badge badge-hidden">Hidden</span>;
  }
  return <span className="badge badge-active">Active</span>;
}
