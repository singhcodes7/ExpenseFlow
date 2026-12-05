import { useState, useMemo } from "react";
import { apiRequest } from "../api";
import styles from "./Changepassword.module.css";

// Helper function to check password strength - moved outside component
const checkPasswordStrength = (password) => {
  let strength = "weak";
  if (password.length >= 8) {
    strength = "medium";
    if (/[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
      strength = "strong";
    }
  }
  return strength;
};

function ChangePassword({ onBack, onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  
  // Use useMemo to calculate derived state
  const passwordMatch = useMemo(() => {
    if (!newPassword && !confirmPassword) return true;
    return !newPassword || !confirmPassword || newPassword === confirmPassword;
  }, [newPassword, confirmPassword]);
  
  const passwordStrength = useMemo(() => {
    return newPassword ? checkPasswordStrength(newPassword) : "";
  }, [newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setMessage("");
    setError("");

    if (!passwordMatch) {
      setError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest("/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setMessage(data.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onPasswordChanged();
    } catch (err) {
      setError(err.message || "Unable to change password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.profileCard}>
      <div className={styles.profileCardHeading}>
        <p className={styles.securityLabel}>SECURITY</p>
        <h2 className={styles.profileCardTitle}>Change password</h2>
        <p className={styles.profileCardSubtitle}>
          Ensure your account is using a long, secure password.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.profileField}>
          <label className={styles.profileLabel} htmlFor="currentPassword">Current password</label>
          <input
            id="currentPassword"
            className={styles.profileInput}
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            disabled={loading}
            aria-label="Current password"
          />
        </div>

        <div className={styles.profileField}>
          <label className={styles.profileLabel} htmlFor="newPassword">New password</label>
          <input
            id="newPassword"
            className={styles.profileInput}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            disabled={loading}
            aria-label="New password"
          />
        </div>

        <div className={styles.profileField}>
          <label className={styles.profileLabel} htmlFor="confirmPassword">Confirm new password</label>
          <input
            id="confirmPassword"
            className={styles.profileInput}
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
            aria-label="Confirm new password"
            aria-describedby="confirmPasswordError"
          />
          {!passwordMatch && (
            <div id="confirmPasswordError" className={styles.errorMessage}>
              Passwords do not match.
            </div>
          )}
        </div>

        {error && (
          <div className={styles.errorMessage} role="alert">
            <span aria-hidden="true">!</span> {error}
          </div>
        )}

        {passwordStrength && (
          <div className={`${styles.passwordStrengthIndicator} ${
            passwordStrength === 'weak' ? styles.passwordStrengthWeak : 
            passwordStrength === 'medium' ? styles.passwordStrengthMedium : 
            styles.passwordStrengthStrong
          }`}>
            Password strength: {passwordStrength}
          </div>
        )}

        {message && (
          <div className={styles.successMessage} role="status">
            {message}
          </div>
        )}

        <div className={styles.buttonRow}>
          <button
            type="submit"
            className={`${styles.profileButton} ${styles.profileButtonPrimary}`}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Changing password..." : "Update password"}
          </button>

          <button
            type="button"
            className={`${styles.profileButton} ${styles.profileButtonSecondary}`}
            onClick={onBack}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default ChangePassword;