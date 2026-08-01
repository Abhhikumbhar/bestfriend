import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import CartItem from '../../components/CartItem/CartItem';
import OrderSummary from '../../components/OrderSummary/OrderSummary';
import EmptyState from '../../components/EmptyState/EmptyState';
import './Cart.css';

/**
 * Cart
 * ---------------------------------------------------------------------------
 * Shows every item currently in the cart plus a live order summary.
 * Cart mutations (quantity, remove) are handled inside CartItem itself via
 * CartContext, keeping this page focused on layout.
 * ---------------------------------------------------------------------------
 */
export default function Cart() {
  const { cartItems, subtotal, tax, deliveryFee, total, FREE_DELIVERY_THRESHOLD } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="fh-container" style={{ padding: '4rem 0' }}>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          message="Looks like you haven't added anything yet. Let's fix that."
          actionLabel="Browse the Menu"
          actionTo="/"
        />
      </div>
    );
  }

  return (
    <div className="fh-container fh-cart-page">
      <h1 className="fh-cart-page__title">Your Cart</h1>

      <div className="fh-cart-page__layout">
        <div className="ticket-surface fh-cart-page__items">
          {cartItems.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <OrderSummary
          subtotal={subtotal}
          tax={tax}
          deliveryFee={deliveryFee}
          total={total}
          freeDeliveryThreshold={FREE_DELIVERY_THRESHOLD}
        >
          <Link to="/checkout" className="btn fh-btn-primary">
            Proceed to Checkout
          </Link>
        </OrderSummary>
      </div>
    </div>
  );
}
