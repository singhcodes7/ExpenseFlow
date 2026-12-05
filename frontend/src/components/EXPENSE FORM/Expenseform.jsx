import { useState } from "react";
import styles from "./Expenseform.module.css";
import { apiRequest } from "../../api";

function Expenseform({ categories = [], setExpenses }) {
  const getCategoryName = (cat) =>
    typeof cat === "string" ? cat : cat?.name || "";
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(
    () => getCategoryName(categories[0]) || "Food",
  );
  const [customCategory, setCustomCategory] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceInterval, setRecurrenceInterval] = useState("monthly");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [isCapitalExpense, setIsCapitalExpense] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Inline validation errors
  const [nameError, setNameError] = useState("");
  const [amountError, setAmountError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const validateForm = () => {
    let isValid = true;
    
    if (!name.trim()) {
      setNameError("Please enter a description for the expense.");
      isValid = false;
    } else {
      setNameError("");
    }
    
    if (!amount || Number(amount) <= 0) {
      setAmountError("Please enter a valid amount greater than zero.");
      isValid = false;
    } else {
      setAmountError("");
    }
    
    if (category === "Other" && !customCategory.trim()) {
      setCategoryError("Please enter a custom category name.");
      isValid = false;
    } else {
      setCategoryError("");
    }
    
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate before submission
    if (!validateForm()) {
      return;
    }

    const trimmedName = name.trim();
    const parsedAmount = Number(amount);
    const selectedCategory =
      category === "Other" ? customCategory.trim() : getCategoryName(category);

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
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {error && (
        <div className={styles.error} role="alert">
          <span className={styles.errorIcon}>⚠</span>
          <span className={styles.errorText}>{error}</span>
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
          placeholder="e.g. Grocery store, Wi-Fi bill"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          disabled={loading}
          aria-invalid={!!nameError}
          aria-describedby={nameError ? "expense-name-error" : undefined}
        />
        {nameError && (
          <div 
            id="expense-name-error" 
            className={styles.error}
            role="alert"
          >
            <span className={styles.errorIcon}>⚠</span>
            <span className={styles.errorText}>{nameError}</span>
          </div>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="expense-amount">
          Amount (₹)
        </label>
        <input
          id="expense-amount"
          className={styles.input}
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={loading}
          aria-invalid={!!amountError}
          aria-describedby={amountError ? "expense-amount-error" : undefined}
        />
        {amountError && (
          <div 
            id="expense-amount-error" 
            className={styles.error}
            role="alert"
          >
            <span className={styles.errorIcon}>⚠</span>
            <span className={styles.errorText}>{amountError}</span>
          </div>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="expense-category">
          Category
        </label>
        <select
          id="expense-category"
          className={styles.select}
          value={getCategoryName(category)}
          onChange={(e) => setCategory(e.target.value)}
          disabled={loading}
          aria-invalid={!!categoryError}
          aria-describedby={categoryError ? "expense-category-error" : undefined}
        >
          {categories.map((cat) => {
            const catName = typeof cat === "string" ? cat : cat.name;
            return (
              <option key={catName} value={catName}>
                {catName}
              </option>
            );
          })}
          <option value="Other">Other (Custom category)</option>
        </select>
        {categoryError && (
          <div 
            id="expense-category-error" 
            className={styles.error}
            role="alert"
          >
            <span className={styles.errorIcon}>⚠</span>
            <span className={styles.errorText}>{categoryError}</span>
          </div>
        )}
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
            onChange={(e) => setCustomCategory(e.target.value)}
            maxLength={50}
            disabled={loading}
          />
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="payment-mode">
          Payment mode / Account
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

      <div className={`${styles.field} ${styles.checkboxRow}`}>
        <label htmlFor="is-capital" className={styles.checkboxLabel}>
          Mark as Capital Asset / Major Purchase <br/> (Excludes from monthly budget
          limit)
        </label>
        <input
          id="is-capital"
          type="checkbox"
          className={styles.checkbox}
          checked={isCapitalExpense}
          onChange={(e) => setIsCapitalExpense(e.target.checked)}
          disabled={loading}
        />
      </div>

      <div className={`${styles.field} ${styles.checkboxRow}`}>
        <label htmlFor="is-recurring" className={styles.checkboxLabel}>
          Make this a recurring subscription / expense
        </label>
        <input
          id="is-recurring"
          type="checkbox"
          className={styles.checkbox}
          checked={isRecurring}
          onChange={(e) => setIsRecurring(e.target.checked)}
          disabled={loading}
        />
      </div>

      {isRecurring && (
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="recurrence-interval">
            Repeat frequency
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
        {loading ? "Adding..." : "Add expense"}
      </button>
    </form>
  );
}

export default Expenseform;
