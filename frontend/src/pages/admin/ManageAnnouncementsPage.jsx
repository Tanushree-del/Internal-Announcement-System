import { useState } from "react";
import { announcementsApi } from "../../api/endpoints";
import { useApi } from "../../hooks/useApi";
import { Spinner } from "../../components/Spinner";
import { ErrorState } from "../../components/ErrorState";
import { AnnouncementStatusBadge } from "../../components/Badges";
import { Modal } from "../../components/Modal";
import { Field } from "../../components/Field";
import { Toast } from "../../components/Toast";
import { formatDate, todayIsoDate } from "../../utils/format";

const EMPTY_FORM = { title: "", description: "", expiryDate: todayIsoDate() };

export function ManageAnnouncementsPage() {
  const { data: items, loading, error, reload } = useApi(() => announcementsApi.getAll(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const openCreate = () => {
    setEditingItem(null);
    setForm({ title: "", description: "", expiryDate: todayIsoDate() });
    setFieldErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description,
      expiryDate: item.expiryDate,
    });
    setFieldErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    setFieldErrors({});

    try {
      if (editingItem) {
        await announcementsApi.update(editingItem.id, form);
        setToast({ message: "Announcement updated", type: "success" });
      } else {
        await announcementsApi.create(form);
        setToast({ message: "Announcement created", type: "success" });
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(err.message || "Failed to save announcement");
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (item) => {
    try {
      await announcementsApi.updateVisibility(item.id, !item.active);
      setToast({
        message: !item.active ? "Announcement is now visible" : "Announcement hidden",
        type: "success",
      });
      reload();
    } catch (err) {
      setToast({ message: err.message || "Failed to update visibility", type: "error" });
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await announcementsApi.remove(item.id);
      setToast({ message: "Announcement deleted", type: "success" });
      reload();
    } catch (err) {
      setToast({ message: err.message || "Failed to delete announcement", type: "error" });
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Manage Announcements</h2>
          <p className="muted">Create, edit, control visibility, or delete company announcements</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + New Announcement
        </button>
      </div>

      {loading && <Spinner />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && items?.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "2.5rem" }}>
          <p className="muted">No announcements created yet. Click "+ New Announcement" to start.</p>
        </div>
      )}

      {!loading && !error && items?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.title}</strong>
                    <div className="muted" style={{ fontSize: "0.82rem", maxWidth: "340px" }}>
                      {item.description}
                    </div>
                  </td>
                  <td>{formatDate(item.expiryDate)}</td>
                  <td>
                    <AnnouncementStatusBadge active={item.active} expired={item.expired} />
                  </td>
                  <td className="muted">{item.createdBy}</td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleVisibility(item)}
                      >
                        {item.active ? "Hide" : "Show"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editingItem ? "Edit Announcement" : "Create Announcement"}
        onClose={() => setModalOpen(false)}
      >
        {formError && <div className="alert-error">{formError}</div>}
        <form onSubmit={handleSave}>
          <Field label="Title" error={fieldErrors.title}>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={150}
              required
            />
          </Field>

          <Field label="Description" error={fieldErrors.description}>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={2000}
              required
            />
          </Field>

          <Field label="Expiry Date" error={fieldErrors.expiryDate}>
            <input
              type="date"
              min={todayIsoDate()}
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              required
            />
          </Field>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingItem ? "Update" : "Publish"}
            </button>
          </div>
        </form>
      </Modal>

      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
