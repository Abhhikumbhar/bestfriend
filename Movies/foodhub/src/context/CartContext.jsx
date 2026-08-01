import { createContext, useContext, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/localStorageHelpers';
import { useToastContext } from './ToastContext';

/**
 * CartContext
 * ---------------------------------------------------------------------------
 * Single source of truth for the shopping cart. Cart items are stored as:
 *   { id, name, price, image, quantity }
 * and persisted to localStorage so the cart survives page refreshes.
 *
 * Business rules (tax + delivery) live here so Cart & Checkout pages
 * always compute the same totals.
 * ---------------------------------------------------------------------------
 */

const CartContext = createContext(null);

const TAX_RATE = 0.05; // 5% GST-style tax, applied to subtotal
const DELIVERY_FEE = 40; // flat delivery charge in INR
const FREE_DELIVERY_THRESHOLD = 500; // orders above this get free delivery

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useLocalStorage(STORAGE_KEYS.CART, []);
  const { showToast } = useToastContext();

  /** Add a food item to the cart, or increment quantity if it already exists. */
  const addToCart = useCallback(
    (food, quantity = 1) => {
      setCartItems((current) => {
        const existing = current.find((item) => item.id === food.id);
        if (existing) {
          return current.map((item) =>
            item.id === food.id ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...current,
          {
            id: food.id,
            name: food.name,
            price: food.price,
            image: food.image,
            quantity,
          },
        ];
      });
      showToast(`${food.name} added to cart`, 'success');
    },
    [setCartItems, showToast]
  );

  /** Remove an item entirely from the cart. */
  const removeFromCart = useCallback(
    (foodId) => {
      setCartItems((current) => {
        const item = current.find((i) => i.id === foodId);
        if (item) showToast(`${item.name} removed from cart`, 'info');
        return current.filter((i) => i.id !== foodId);
      });
    },
    [setCartItems, showToast]
  );

  /** Set an exact quantity; removes the item if quantity drops to 0. */
  const updateQuantity = useCallback(
    (foodId, quantity) => {
      if (quantity <= 0) {
        removeFromCart(foodId);
        return;
      }
      setCartItems((current) =>
        current.map((item) => (item.id === foodId ? { ...item, quantity } : item))
      );
    },
    [setCartItems, removeFromCart]
  );

  const increment = useCallback(
    (foodId) => {
      setCartItems((current) =>
        current.map((item) => (item.id === foodId ? { ...item, quantity: item.quantity + 1 } : item))
      );
    },
    [setCartItems]
  );

  const decrement = useCallback(
    (foodId) => {
      const item = cartItems.find((i) => i.id === foodId);
      if (item && item.quantity <= 1) {
        removeFromCart(foodId);
        return;
      }
      setCartItems((current) =>
        current.map((i) => (i.id === foodId ? { ...i, quantity: i.quantity - 1 } : i))
      );
    },
    [cartItems, setCartItems, removeFromCart]
  );

  /** Empties the cart entirely (used after a successful order). */
  const clearCart = useCallback(() => {
    setCartItems([]);
  }, [setCartItems]);

  // Derived totals — recomputed only when cartItems changes.
  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const total = +(subtotal + tax + deliveryFee).toFixed(2);
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotal, tax, deliveryFee, total, itemCount };
  }, [cartItems]);

  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      increment,
      decrement,
      clearCart,
      ...totals,
      FREE_DELIVERY_THRESHOLD,
    }),
    [cartItems, addToCart, removeFromCart, updateQuantity, increment, decrement, clearCart, totals]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/** Convenience hook so components can do `const { cartItems } = useCart()`. */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
