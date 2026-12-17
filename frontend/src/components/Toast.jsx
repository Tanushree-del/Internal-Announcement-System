import { useEffect } from "react";

export function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast-${type}`}>
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}
      >
        ✕
      </button>
    </div>
  );
}
