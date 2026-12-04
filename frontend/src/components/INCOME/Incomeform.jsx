import { useState } from "react";
import { AlertCircle, IndianRupee, Plus } from "lucide-react";
import styles from "../EXPENSE FORM/Expenseform.module.css";
import { apiRequest } from "../../api";
import Toast from "../TOAST/Toast";

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className={styles.fieldError} role="alert">
      <AlertCircle size={14} aria-hidden="true" />
      {message}
    </p>
  );
}

function IncomeForm({ categories = [], setIncome, showToast: showAppToast }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [toast, setToast] = useState({ message: "", type: "success" });

  const showToast = (message, type = "success") => {
    if (showAppToast) {
      showAppToast(message, type);
    } else {
      setToast({ message, type });
    }
  };

  const clearToast = () => setToast({ message: "", type: "success" });

  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const selectedCategory = category === "Other" ? customCategory.trim() : category;
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Add the income source.";
    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      nextErrors.amount = "Enter an amount greater than zero.";
    }
    if (!category) nextErrors.category = "Choose a category.";
    else if (category === "Other" && !customCategory.trim()) nextErrors.custom = "Name your custom category.";

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setLoading(true);

    try {
      const data = await apiRequest("/income", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          amount: Number(amount),
          category: selectedCategory,
        }),
      });

      setIncome((prevIncome) => [data.income, ...prevIncome]);
      window.dispatchEvent(new Event("income-updated"));
      setName("");
      setAmount("");
      setCategory("");
      setCustomCategory("");

      showToast("Income added successfully.");
    } catch (error) {
      showToast(error.message || "Unable to add income. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-busy={loading} noValidate>
      {!showAppToast && <Toast message={toast.message} type={toast.type} onClose={clearToast} />}

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="income-name">
          Income source
        </label>
        <input
          id="income-name"
          className={styles.input}
          type="text"
          placeholder="e.g. Monthly salary"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearError("name");
          }}
          disabled={loading}
          maxLength={255}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "income-name-error" : undefined}
        />
        <FieldError id="income-name-error" message={errors.name} />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="income-amount">
            Amount
          </label>
          <div className={styles.amountWrap}>
            <IndianRupee size={16} className={styles.amountIcon} aria-hidden="true" />
            <input
              id="income-amount"
              className={`${styles.input} ${styles.amountInput}`}
              type="number"
              inputMode="decimal"
              placeholder="0.00"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                clearError("amount");
              }}
              disabled={loading}
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? "income-amount-error" : undefined}
            />
          </div>
          <FieldError id="income-amount-error" message={errors.amount} />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="income-category">
            Category
          </label>
          <select
            id="income-category"
            className={styles.select}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              clearError("category");
            }}
            disabled={loading}
            aria-invalid={!!errors.category}
            aria-describedby={errors.category ? "income-category-error" : undefined}
          >
            <option value="">Select a category</option>
            {categories.map((item) => {
              const value = typeof item === "string" ? item : item.name;
              return (
                <option key={value} value={value}>
                  {value}
                </option>
              );
            })}
            <option value="Other">Other (custom)</option>
          </select>
          <FieldError id="income-category-error" message={errors.category} />
        </div>
      </div>

      {category === "Other" && (
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="income-custom-category">
            Custom category name
          </label>
          <input
            id="income-custom-category"
            className={styles.input}
            type="text"
            placeholder="e.g. Dividends, Gifts"
            value={customCategory}
            onChange={(e) => {
              setCustomCategory(e.target.value);
              clearError("custom");
            }}
            disabled={loading}
            maxLength={50}
            aria-invalid={!!errors.custom}
            aria-describedby={errors.custom ? "income-custom-error" : undefined}
          />
          <FieldError id="income-custom-error" message={errors.custom} />
        </div>
      )}

      <button className={styles.button} type="submit" disabled={loading}>
        {loading ? <span className={styles.spinner} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
        {loading ? "Saving income..." : "Add income"}
      </button>
    </form>
  );
}

export default IncomeForm;
