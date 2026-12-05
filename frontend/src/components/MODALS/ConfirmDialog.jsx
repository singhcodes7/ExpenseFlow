import { useEffect, useRef, useId } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import styles from "./ConfirmDialog.module.css";

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
  loading = false,
}) {
  const cancelRef = useRef(null);
  const titleId = useId();
  const messageId = useId();
  const latest = useRef({ onClose, loading });

  useEffect(() => {
    latest.current = { onClose, loading };
  });

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement;
    cancelRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape" && !latest.current.loading) latest.current.onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !loading) onClose?.();
  };

  const Icon = danger ? AlertTriangle : HelpCircle;

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
      >
        <span className={`${styles.icon} ${danger ? styles.iconDanger : ""}`} aria-hidden="true">
          <Icon size={20} />
        </span>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p id={messageId} className={styles.message}>
          {message}
        </p>

        <div className={styles.actions}>
          <button
            ref={cancelRef}
            type="button"
            className={`${styles.button} ${styles.cancelButton}`}
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`${styles.button} ${danger ? styles.dangerButton : styles.confirmButton}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <span className={styles.spinner} aria-hidden="true" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
