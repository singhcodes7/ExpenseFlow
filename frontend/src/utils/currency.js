
/**
 * Format currency for Indian Rupee (INR)
 * @param {number|string} amount - The amount to format
 * @param {object} options - Formatting options
 * @param {number} options.minFractionDigits - Minimum decimal places (default: 2)
 * @param {number} options.maxFractionDigits - Maximum decimal places (default: 2)
 * @returns {string} Formatted currency string
 */
export const formatINR = (amount, options = {}) => {
  const { minFractionDigits = 2, maxFractionDigits = 2 } = options;
  
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: minFractionDigits,
    maximumFractionDigits: maxFractionDigits,
  }).format(Number(amount) || 0);
};

/**
 * Format date in short format (e.g., "3 Dec 2026")
 * @param {string|Date} dateInput - The date to format
 * @returns {string} Formatted date string
 */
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
