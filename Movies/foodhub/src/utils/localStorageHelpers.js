/**
 * localStorageHelpers.js
 * ---------------------------------------------------------------------------
 * Thin wrapper around window.localStorage with JSON parsing and defensive
 * error handling (private browsing / storage-full / corrupted data should
 * never crash the app).
 * ---------------------------------------------------------------------------
 */

export function readFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to read "${key}" from localStorage:`, error);
    return fallback;
  }
}

export function writeToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to write "${key}" to localStorage:`, error);
    return false;
  }
}

export const STORAGE_KEYS = {
  CART: 'foodhub_cart',
  ORDERS: 'foodhub_orders',
  THEME: 'foodhub_theme',
};
