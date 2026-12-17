import { useState } from "react";
import { adminApi } from "../../api/endpoints";
import { useApi } from "../../hooks/useApi";
import { Spinner } from "../../components/Spinner";
import { ErrorState } from "../../components/ErrorState";
import { RoleBadge } from "../../components/Badges";
import { Modal } from "../../components/Modal";
import { Field } from "../../components/Field";
import { Toast } from "../../components/Toast";
import { formatDateTime } from "../../utils/format";

export function UsersPage() {
  const { data: users, loading, error, reload } = useApi(() => adminApi.getUsers(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "EMPLOYEE" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    setFieldErrors({});

    try {
      await adminApi.createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        roles: [form.role],
      });
      setModalOpen(false);
      setForm({ name: "", email: "", password: "", role: "EMPLOYEE" });
      setToast({ message: "User created successfully", type: "success" });
      reload();
    } catch (err) {
      setFormError(err.message || "Failed to create user");
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>System Users</h2>
          <p className="muted">View registered employees and administrators</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Create User
        </button>
      </div>

      {loading && <Spinner />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && users && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    {u.roles?.map((r) => (
                      <RoleBadge key={r} role={r} />
                    ))}
                  </td>
                  <td className="muted">{formatDateTime(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title="Create User" onClose={() => setModalOpen(false)}>
        {formError && <div className="alert-error">{formError}</div>}
        <form onSubmit={handleCreateUser}>
          <Field label="Name" error={fieldErrors.name}>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>

          <Field label="Email" error={fieldErrors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </Field>

          <Field label="Password (min 8 chars)" error={fieldErrors.password}>
            <input
              type="password"
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </Field>

          <Field label="Role" error={fieldErrors.roles}>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="EMPLOYEE">EMPLOYEE</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </Field>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
