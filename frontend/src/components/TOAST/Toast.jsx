
import { useEffect, useState } from "react";
import styles from "./Toast.module.css";

function Toast({ message, type = "success", onClose, position = "top-right" }) {
    const [isLeaving, setIsLeaving] = useState(false);

    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            setIsLeaving(true);
            setTimeout(() => {
                onClose && onClose();
            }, 300);
        }, 4000);

        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message && !isLeaving) return null;

    return (
        <div
            className={`
                ${styles.toast}
                ${styles[type]}
                ${styles[position]}
                ${isLeaving ? styles.leaving : styles.entering}
            `}
            role={type === "error" ? "alert" : "status"}
            aria-live={type === "error" ? "assertive" : "polite"}
        >
            <div className={styles.toastContent}>
                <span className={styles.toastIcon} aria-hidden="true">
                    {type === "success" ? "✓" : type === "error" ? "✗" : "ℹ"}
                </span>
                <span className={styles.toastMessage}>{message}</span>
                <button
                    className={styles.closeButton}
                    onClick={() => {
                        setIsLeaving(true);
                        setTimeout(() => {
                            onClose && onClose();
                        }, 300);
                    }}
                    aria-label="Dismiss notification"
                    type="button"
                >
                    ×
                </button>
            </div>
        </div>
    );
}

export default Toast;
