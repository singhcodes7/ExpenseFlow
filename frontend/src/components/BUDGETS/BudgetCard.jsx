import { useState, useEffect, useCallback } from "react";
import { Pencil, X } from "lucide-react";
import { apiRequest } from "../../api";
import { formatINR } from "../../utils/currency";
import styles from "./BudgetCard.module.css";

const formatPercent = (value) => {
  if (!Number.isFinite(value) || value <= 0) return "0%";
  if (value < 1) return "<1%";
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(value))}%`;
};

function BudgetCard({ totalSpent = 0, showToast }) {
  const [budget, setBudget] = useState(20000);
  const [isEditing, setIsEditing] = useState(false);
  const [inputAmount, setInputAmount] = useState("");
  const [inputError, setInputError] = useState("");
  const [saving, setSaving] = useState(false);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthLabel = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const fetchBudget = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/budget?month=${currentMonth}`);
      if (data && data.budget) {
        setBudget(Number(data.budget));
      }
    } catch (err) {
      console.error("Failed to load budget", err);
    }
  }, [currentMonth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBudget();
  }, [fetchBudget]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const val = Number(inputAmount);
    if (!inputAmount || !Number.isFinite(val) || val <= 0) {
      setInputError("Enter a monthly limit greater than zero.");
      return;
    }

    setSaving(true);
    try {
      const data = await apiRequest("/api/budget", {
        method: "POST",
        body: JSON.stringify({ amount: val, month: currentMonth }),
      });
      if (data && data.budget) {
        setBudget(Number(data.budget.amount));
        setIsEditing(false);
        setInputError("");
        showToast?.("Monthly limit updated.");
      }
    } catch (err) {
      console.error("Failed to save budget:", err);
      setInputError(err.message || "Failed to save budget.");
    } finally {
      setSaving(false);
    }
  };

  const spent = Number(totalSpent) || 0;
  const percentage = budget > 0 ? (spent / budget) * 100 : 0;
  const barWidth = Math.min(percentage, 100);
  const isOverBudget = spent > budget;
  const remaining = budget - spent;

  let tone = "ok";
  let statusText = `${formatINR(remaining, { whole: true })} left this month`;
  if (isOverBudget) {
    tone = "over";
    statusText = `Over by ${formatINR(spent - budget, { whole: true })}`;
  } else if (percentage >= 90) {
    tone = "over";
    statusText = `Only ${formatINR(remaining, { whole: true })} left`;
  } else if (percentage >= 75) {
    tone = "warn";
    statusText = `Approaching limit · ${formatINR(remaining, { whole: true })} left`;
  }

  return (
    <section className={styles.note} aria-labelledby="budget-title">
      <div className={styles.noteInner}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{monthLabel}</p>
            <h2 id="budget-title" className={styles.title}>
              Monthly spend
            </h2>
          </div>
          {!isEditing ? (
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => {
                setInputAmount(String(budget));
                setInputError("");
                setIsEditing(true);
              }}
            >
              <Pencil size={14} aria-hidden="true" />
              Edit limit
            </button>
          ) : (
            <button
              type="button"
              className={styles.ghostIcon}
              onClick={() => setIsEditing(false)}
              aria-label="Cancel editing limit"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveBudget} className={styles.form} noValidate>
            <label htmlFor="budget-amount" className={styles.formLabel}>
              Monthly limit (INR)
            </label>
            <div className={styles.formRow}>
              <input
                id="budget-amount"
                type="number"
                inputMode="decimal"
                className={styles.input}
                value={inputAmount}
                onChange={(e) => {
                  setInputAmount(e.target.value);
                  if (inputError) setInputError("");
                }}
                placeholder="20000"
                min="1"
                autoFocus
                aria-invalid={!!inputError}
                aria-describedby={inputError ? "budget-amount-error" : undefined}
                disabled={saving}
              />
              <button type="submit" className={styles.saveBtn} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
            {inputError && (
              <p id="budget-amount-error" className={styles.inputError} role="alert">
                {inputError}
              </p>
            )}
          </form>
        ) : (
          <>
            <div className={styles.figure}>
              <span className={styles.amount}>{formatINR(spent, { whole: true })}</span>
              <span className={styles.ofLimit}>of {formatINR(budget, { whole: true })}</span>
            </div>

            <div
              className={styles.track}
              role="progressbar"
              aria-label="Budget used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(barWidth)}
              aria-valuetext={`${formatPercent(percentage)} of monthly limit used`}
            >
              <div className={`${styles.fill} ${styles[tone]}`} style={{ width: `${barWidth}%` }} />
            </div>

            <div className={styles.footer}>
              <span className={`${styles.status} ${styles[`status_${tone}`]}`}>{statusText}</span>
              <span className={styles.percentage}>
                {formatPercent(percentage)} <span className={styles.percentLabel}>used</span>
              </span>
            </div>
            <p className={styles.caption}>Operating expenses only. Capital assets never count toward this limit.</p>
          </>
        )}
      </div>
    </section>
  );
}

export default BudgetCard;
