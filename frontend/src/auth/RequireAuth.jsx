import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { hasRole, isAdmin } from "../utils/permissions";

export function RequireAuth({ children, requiredRole }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && !hasRole(user, requiredRole)) {
    const fallback = isAdmin(user) ? "/admin" : "/announcements";
    return <Navigate to={fallback} replace />;
  }

  return children;
}
