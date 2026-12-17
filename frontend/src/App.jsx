import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { RequireAuth } from "./auth/RequireAuth";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { EmployeeDashboardPage } from "./pages/EmployeeDashboardPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { ManageAnnouncementsPage } from "./pages/admin/ManageAnnouncementsPage";
import { UsersPage } from "./pages/admin/UsersPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { isAdmin } from "./utils/permissions";

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin(user) ? "/admin" : "/announcements"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route path="/announcements" element={<EmployeeDashboardPage />} />

            <Route
              path="/admin"
              element={
                <RequireAuth requiredRole="ADMIN">
                  <AdminDashboardPage />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/announcements"
              element={
                <RequireAuth requiredRole="ADMIN">
                  <ManageAnnouncementsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/users"
              element={
                <RequireAuth requiredRole="ADMIN">
                  <UsersPage />
                </RequireAuth>
              }
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
