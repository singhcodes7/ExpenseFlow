import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import styles from "./Toast.module.css";

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

function Toast({ message, type = "success", onClose, position = "top-right" }) {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (!message) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLeaving(false);

    let closeTimer;
    const timer = setTimeout(() => {
      setIsLeaving(true);
      closeTimer = setTimeout(() => onClose && onClose(), 250);
    }, 4000);

    return () => {
      clearTimeout(timer);
      clearTimeout(closeTimer);
    };
  }, [message, onClose]);

  if (!message) return null;

  const Icon = ICONS[type] || Info;

  return (
    <div
      className={`${styles.toast} ${styles[type] || ""} ${styles[position] || ""} ${isLeaving ? styles.leaving : styles.entering}`}
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
    >
      <span className={styles.toastIcon} aria-hidden="true">
        <Icon size={18} />
      </span>
      <span className={styles.toastMessage}>{message}</span>
      <button
        className={styles.closeButton}
        onClick={() => {
          setIsLeaving(true);
          setTimeout(() => onClose && onClose(), 250);
        }}
        aria-label="Dismiss notification"
        type="button"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default Toast;
