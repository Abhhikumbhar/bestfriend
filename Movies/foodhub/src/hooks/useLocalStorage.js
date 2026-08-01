import { useState, useEffect } from 'react';
import { readFromStorage, writeToStorage } from '../utils/localStorageHelpers';

/**
 * useLocalStorage
 * ---------------------------------------------------------------------------
 * Drop-in replacement for useState that automatically persists its value
 * to localStorage under the given key, and hydrates from it on first render.
 *
 * @param {string} key       localStorage key
 * @param {*} initialValue   default value if nothing is stored yet
 * @returns {[value, setValue]}
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readFromStorage(key, initialValue));

  useEffect(() => {
    writeToStorage(key, value);
  }, [key, value]);

  return [value, setValue];
}
