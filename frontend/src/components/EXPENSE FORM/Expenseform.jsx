import { useState } from "react";
import { AlertCircle, IndianRupee, Plus } from "lucide-react";
import styles from "./Expenseform.module.css";
import { apiRequest } from "../../api";

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className={styles.fieldError} role="alert">
      <AlertCircle size={14} aria-hidden="true" />
      {message}
    </p>
  );
}

function Expenseform({ categories = [], setExpenses, showToast }) {
  const getCategoryName = (cat) => (typeof cat === "string" ? cat : cat?.name || "");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(() => getCategoryName(categories[0]) || "Food");
  const [customCategory, setCustomCategory] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceInterval, setRecurrenceInterval] = useState("monthly");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [isCapitalExpense, setIsCapitalExpense] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [nameError, setNameError] = useState("");
  const [amountError, setAmountError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const validateForm = () => {
    let isValid = true;

    if (!name.trim()) {
      setNameError("Add a short description.");
      isValid = false;
    } else {
      setNameError("");
    }

    if (!amount || Number(amount) <= 0) {
      setAmountError("Enter an amount greater than zero.");
      isValid = false;
    } else {
      setAmountError("");
    }

    if (category === "Other" && !customCategory.trim()) {
      setCategoryError("Name your custom category.");
      isValid = false;
    } else {
      setCategoryError("");
    }

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const trimmedName = name.trim();
    const parsedAmount = Number(amount);
    const selectedCategory = category === "Other" ? customCategory.trim() : getCategoryName(category);

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify({
          name: trimmedName,
          amount: parsedAmount,
          category: selectedCategory,
          is_recurring: isRecurring,
          recurrence_interval: isRecurring ? recurrenceInterval : null,
          payment_mode: paymentMode,
          is_capital_expense: isCapitalExpense,
        }),
      });

      setExpenses((prev) => [data.expense, ...prev]);
      setName("");
      setAmount("");
      setCustomCategory("");
      setCategory(getCategoryName(categories[0]) || "Food");
      setIsRecurring(false);
      setRecurrenceInterval("monthly");
      setPaymentMode("UPI");
      setIsCapitalExpense(false);
      setNameError("");
      setAmountError("");
      setCategoryError("");
      showToast?.(`Added “${trimmedName}”.`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate aria-busy={loading}>
      {error && (
        <div className={styles.formError} role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="expense-name">
          Description
        </label>
        <input
          id="expense-name"
          className={styles.input}
          type="text"
          placeholder="e.g. Groceries, Wi-Fi bill"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError("");
          }}
          maxLength={100}
          disabled={loading}
          aria-invalid={!!nameError}
          aria-describedby={nameError ? "expense-name-error" : undefined}
        />
        <FieldError id="expense-name-error" message={nameError} />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="expense-amount">
            Amount
          </label>
          <div className={styles.amountWrap}>
            <IndianRupee size={16} className={styles.amountIcon} aria-hidden="true" />
            <input
              id="expense-amount"
              className={`${styles.input} ${styles.amountInput}`}
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (amountError) setAmountError("");
              }}
              disabled={loading}
              aria-invalid={!!amountError}
              aria-describedby={amountError ? "expense-amount-error" : undefined}
            />
          </div>
          <FieldError id="expense-amount-error" message={amountError} />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="expense-category">
            Category
          </label>
          <select
            id="expense-category"
            className={styles.select}
            value={getCategoryName(category)}
            onChange={(e) => {
              setCategory(e.target.value);
              if (categoryError) setCategoryError("");
            }}
            disabled={loading}
          >
            {categories.map((cat) => {
              const catName = typeof cat === "string" ? cat : cat.name;
              return (
                <option key={catName} value={catName}>
                  {catName}
                </option>
              );
            })}
            <option value="Other">Other (custom)</option>
          </select>
        </div>
      </div>

      {category === "Other" && (
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="custom-category">
            Custom category name
          </label>
          <input
            id="custom-category"
            className={styles.input}
            type="text"
            placeholder="e.g. Gadgets, Subscriptions"
            value={customCategory}
            onChange={(e) => {
              setCustomCategory(e.target.value);
              if (categoryError) setCategoryError("");
            }}
            maxLength={50}
            disabled={loading}
            aria-invalid={!!categoryError}
            aria-describedby={categoryError ? "expense-category-error" : undefined}
          />
          <FieldError id="expense-category-error" message={categoryError} />
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="payment-mode">
          Paid with
        </label>
        <select
          id="payment-mode"
          className={styles.select}
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value)}
          disabled={loading}
        >
          <option value="UPI">UPI / Google Pay</option>
          <option value="Credit Card">Credit Card</option>
          <option value="Debit Card">Debit Card / Bank Account</option>
          <option value="Cash">Cash</option>
        </select>
      </div>

      <div className={styles.checks}>
        <label htmlFor="is-capital" className={styles.checkRow}>
          <input
            id="is-capital"
            type="checkbox"
            className={styles.checkbox}
            checked={isCapitalExpense}
            onChange={(e) => setIsCapitalExpense(e.target.checked)}
            disabled={loading}
          />
          <span className={styles.checkText}>
            <strong>Capital asset</strong>
            <small>A major purchase like a car or investment. Kept out of your monthly limit.</small>
          </span>
        </label>

        <label htmlFor="is-recurring" className={styles.checkRow}>
          <input
            id="is-recurring"
            type="checkbox"
            className={styles.checkbox}
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            disabled={loading}
          />
          <span className={styles.checkText}>
            <strong>Recurring</strong>
            <small>A subscription or bill that repeats.</small>
          </span>
        </label>
      </div>

      {isRecurring && (
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="recurrence-interval">
            Repeats
          </label>
          <select
            id="recurrence-interval"
            className={styles.select}
            value={recurrenceInterval}
            onChange={(e) => setRecurrenceInterval(e.target.value)}
            disabled={loading}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      )}

      <button type="submit" className={styles.button} disabled={loading}>
        {loading ? <span className={styles.spinner} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
        {loading ? "Adding..." : "Add expense"}
      </button>
    </form>
  );
}

export default Expenseform;
