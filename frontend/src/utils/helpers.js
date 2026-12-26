/**
 * Debounces a function execution.
 * @param {Function} func - The function to debounce.
 * @param {number} wait - The delay in milliseconds.
 * @returns {Function} - The debounced function.
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Truncates a string to a specified maximum length and appends an ellipsis.
 * @param {string} str - The string to truncate.
 * @param {number} [maxLength=50] - The maximum length before truncation.
 * @returns {string} - The truncated string.
 */
export function truncateText(str, maxLength = 50) {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return `${str.substring(0, maxLength)}...`;
}

/**
 * Combines multiple CSS class names into a single space-separated string, filtering out falsy values.
 * @(...string|undefined|null|boolean) classes - Class names or conditions.
 * @returns {string} - The combined class string.
 */
export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}
