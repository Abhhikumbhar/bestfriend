/**
 * Formats a number as an Indian Rupee currency string.
 * e.g. formatCurrency(1234.5) -> "₹1,234.50"
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}
