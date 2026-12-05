import { useState, useEffect } from "react";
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
  loading = false
}) {
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Use setTimeout to avoid synchronous state update warning
      const timer = setTimeout(() => setIsOpening(true), 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Reset isOpening when dialog closes
  useEffect(() => {
    if (!isOpen) {
      // Use setTimeout to avoid synchronous state update warning
      const timer = setTimeout(() => setIsOpening(false), 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen && !isOpening) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div 
      className={styles.overlay}
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div 
        className={`${styles.dialog} ${isOpening ? styles.open : ""}`}
        style={isOpening ? { animation: "fadeIn 0.2s ease-out forwards" } : {}}
      >
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.message}>{message}</p>
        
        <div className={styles.actions}>
          <button
            className={`${styles.button} ${styles.cancelButton}`}
            onClick={onClose}
            disabled={loading}
            aria-label={cancelText}
          >
            {cancelText}
          </button>
          <button
            className={`${styles.button} ${danger ? styles.dangerButton : styles.confirmButton}`}
            onClick={onConfirm}
            disabled={loading}
            aria-label={confirmText}
          >
            {loading ? (
              <span className={styles.spinner} />
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;