/**
 * Date formatting and calendar helper functions for the frontend application.
 */

/**
 * Format a date string or timestamp into a readable date string.
 * @param {string|Date|number} dateInput - The date to format.
 * @param {Object} options - Intl.DateTimeFormat options.
 * @returns {string} Formatted date string.
 */
export const formatDate = (dateInput, options = {}) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  };

  return new Intl.DateTimeFormat('en-US', defaultOptions).format(date);
};

/**
 * Format a date string or timestamp into a time string.
 * @param {string|Date|number} dateInput - The date to format.
 * @returns {string} Formatted time string (e.g., "2:30 PM").
 */
export const formatTime = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};

/**
 * Format a date range (start to end).
 * @param {string|Date|number} startDate - Start date.
 * @param {string|Date|number} endDate - End date.
 * @returns {string} Formatted date range string.
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate) return '';
  const formattedStart = formatDate(startDate);
  if (!endDate) return formattedStart;

  const formattedEnd = formatDate(endDate);
  if (formattedStart === formattedEnd) {
    return `${formattedStart}, ${formatTime(startDate)} - ${formatTime(endDate)}`;
  }

  return `${formattedStart} - ${formattedEnd}`;
};

/**
 * Check if a given date is today.
 * @param {string|Date|number} dateInput - The date to check.
 * @returns {boolean} True if the date is today.
 */
export const isToday = (dateInput) => {
  if (!dateInput) return false;
  const date = new Date(dateInput);
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

/**
 * Get days of the month for a calendar view.
 * @param {number} year - Four-digit year.
 * @param {number} month - Zero-indexed month (0-11).
 * @returns {Array<Object>} Array of day objects containing date, isCurrentMonth, etc.
 */
export const getCalendarMonthDays = (year, month) => {
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const days = [];
  const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 (Sun) to 6 (Sat)

  // Previous month's trailing days
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const dayDate = new Date(year, month - 1, prevMonthLastDay - i);
    days.push({
      date: dayDate,
      dateString: dayDate.toISOString().split('T')[0],
      dayNumber: prevMonthLastDay - i,
      isCurrentMonth: false,
    });
  }

  // Current month's days
  for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
    const dayDate = new Date(year, month, i);
    days.push({
      date: dayDate,
      dateString: dayDate.toISOString().split('T')[0],
      dayNumber: i,
      isCurrentMonth: true,
    });
  }

  // Next month's leading days to complete the grid (up to 42 cells / 6 weeks)
  const remainingCells = 42 - days.length;
  for (let i = 1; i <= remainingCells; i++) {
    const dayDate = new Date(year, month + 1, i);
    days.push({
      date: dayDate,
      dateString: dayDate.toISOString().split('T')[0],
      dayNumber: i,
      isCurrentMonth: false,
    });
  }

  return days;
};

/**
 * Get month name from month index.
 * @param {number} monthIndex - Zero-indexed month (0-11).
 * @returns {string} Full month name.
 */
export const getMonthName = (monthIndex) => {
  const date = new Date(2026, monthIndex, 1);
  return new Intl.DateTimeFormat('en-US', { month: 'long' }).format(date);
};
