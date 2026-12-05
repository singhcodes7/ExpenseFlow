const formatterCache = new Map();

const getFormatter = (minFractionDigits, maxFractionDigits) => {
  const key = `${minFractionDigits}-${maxFractionDigits}`;
  if (!formatterCache.has(key)) {
    formatterCache.set(
      key,
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: minFractionDigits,
        maximumFractionDigits: maxFractionDigits,
      }),
    );
  }
  return formatterCache.get(key);
};

/**
 * Single source of truth for money formatting (Indian Rupee, en-IN grouping).
 * @param {number|string} amount
 * @param {{ minFractionDigits?: number, maxFractionDigits?: number, whole?: boolean }} options
 *   `whole: true` rounds to whole rupees (used for headline figures).
 */
export const formatINR = (amount, options = {}) => {
  const { whole = false } = options;
  const minFractionDigits = whole ? 0 : (options.minFractionDigits ?? 2);
  const maxFractionDigits = whole ? 0 : (options.maxFractionDigits ?? 2);
  return getFormatter(minFractionDigits, maxFractionDigits).format(
    Number(amount) || 0,
  );
};

export const isCapitalExpense = (expense) =>
  expense?.is_capital_expense === true || expense?.is_capital_expense === "true";

export const formatDate = (dateInput) => {
  if (!dateInput) return "-";

  try {
    const date = new Date(dateInput);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};
export const todayISO = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};