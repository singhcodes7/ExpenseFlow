import styles from "./Header.module.css";
import { ExternalLink, Sun, Moon } from "lucide-react";

function Header({ darkMode, onToggleTheme, onOpenProfile, compact = false }) {
    return (
        <header className={`${styles.header} ${compact ? styles.compact : ""}`}>
            <div className={styles.inner}>
                <button
                    type="button"
                    className={styles.brand}
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    aria-label="ExpenseFlow home"
                >
                   
                    <span className={styles.brandText}>
                        <span className={styles.brandName}>
                            Expense<span className={styles.brandAccent}>Flow</span>
                        </span>
                    </span>
                </button>

                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.toggle}
                        onClick={onToggleTheme}
                        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                        aria-pressed={darkMode}
                        title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                    >
                        {darkMode ? (
                            <Sun size={19} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" />
                        ) : (
                            <Moon size={19} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" />
                        )}
                    </button>

                    <button
                        type="button"
                        className={styles.profileButton}
                        onClick={onOpenProfile}
                    >
                        <span className={styles.profileIcon} aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                                strokeLinejoin="round">
                                <circle cx="12" cy="8" r="4" />
                                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                            </svg>
                        </span>
                        <span>My profile</span>
                        <span className={styles.profileArrow} aria-hidden="true">
                          <ExternalLink size={14} strokeWidth={1.6} />
                        </span>
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Header;