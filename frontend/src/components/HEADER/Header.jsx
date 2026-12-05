import styles from "./Header.module.css";
import { Sun, Moon, IndianRupee } from "lucide-react";

function Header({ darkMode, onToggleTheme, onOpenProfile, compact = false, avatarSrc, initials }) {
  return (
    <header className={`${styles.header} ${compact ? styles.compact : ""}`}>
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.brand}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="ExpenseFlow, scroll to top"
        >
          <span className={styles.brandMark} aria-hidden="true">
            <IndianRupee size={16} strokeWidth={2.4} />
          </span>
          <span className={styles.brandName}>
            Expense<span className={styles.brandAccent}>Flow</span>
          </span>
        </button>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={onToggleTheme}
            aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={darkMode}
            title={darkMode ? "Light theme" : "Dark theme"}
          >
            {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>

          {compact && (
            <button
              type="button"
              className={styles.avatarButton}
              onClick={onOpenProfile}
              aria-label="Open profile"
              title="My profile"
            >
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className={styles.avatarImg} />
              ) : (
                <span aria-hidden="true">{initials}</span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;