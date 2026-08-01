import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToastContext } from '../../context/ToastContext';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../../utils/localStorageHelpers';
import { validateCheckoutForm } from '../../utils/validators';
import OrderSummary from '../../components/OrderSummary/OrderSummary';
import EmptyState from '../../components/EmptyState/EmptyState';
import './Checkout.css';

const PAYMENT_METHODS = [
  { value: 'COD', label: 'Cash on Delivery', icon: '💵' },
  { value: 'UPI', label: 'UPI', icon: '📱' },
  { value: 'CARD', label: 'Card', icon: '💳' },
];

/**
 * Checkout
 * ---------------------------------------------------------------------------
 * Collects customer name, phone, address and payment method; validates all
 * fields; on success, writes a new order record to localStorage (order
 * history), clears the cart, and redirects to /orders.
 * ---------------------------------------------------------------------------
 */
export default function Checkout() {
  const { cartItems, subtotal, tax, deliveryFee, total, FREE_DELIVERY_THRESHOLD, clearCart } = useCart();
  const { showToast } = useToastContext();
  const [orders, setOrders] = useLocalStorage(STORAGE_KEYS.ORDERS, []);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    address: '',
    paymentMethod: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear that field's error as soon as the user starts fixing it.
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSelectPayment = (method) => {
    setForm((prev) => ({ ...prev, paymentMethod: method }));
    setErrors((prev) => ({ ...prev, paymentMethod: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { isValid, errors: validationErrors } = validateCheckoutForm(form);
    setErrors(validationErrors);
    if (!isValid) {
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }

    setIsSubmitting(true);

    // Build the order record. In a real app this would be a POST to a backend;
    // here we persist it directly to localStorage as "order history".
    const newOrder = {
      id: `FH-${Date.now().toString().slice(-8)}`,
      date: new Date().toISOString(),
      items: cartItems,
      subtotal,
      tax,
      deliveryFee,
      total,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      paymentMethod: form.paymentMethod,
      status: 'Placed',
    };

    // Small delay to simulate network latency for placing the order.
    setTimeout(() => {
      setOrders([newOrder, ...orders]);
      clearCart();
      setIsSubmitting(false);
      showToast('Order placed successfully!', 'success');
      navigate('/orders');
    }, 600);
  };

  if (cartItems.length === 0) {
    return (
      <div className="fh-container" style={{ padding: '4rem 0' }}>
        <EmptyState
          icon="🧾"
          title="Nothing to check out"
          message="Add a few dishes to your cart before heading to checkout."
          actionLabel="Browse the Menu"
          actionTo="/"
        />
      </div>
    );
  }

  return (
    <div className="fh-container fh-checkout">
      <h1 className="fh-checkout__title">Checkout</h1>

      <div className="fh-checkout__layout">
        <form className="ticket-surface fh-checkout__form" onSubmit={handleSubmit} noValidate>
          <div className="fh-form-group">
            <label htmlFor="customerName">Full Name</label>
            <input
              id="customerName"
              type="text"
              value={form.customerName}
              onChange={handleChange('customerName')}
              className={errors.customerName ? 'fh-input fh-input--error' : 'fh-input'}
              placeholder="e.g. Priya Sharma"
              aria-invalid={!!errors.customerName}
              aria-describedby="customerName-error"
            />
            {errors.customerName && (
              <span className="fh-form-error" id="customerName-error">{errors.customerName}</span>
            )}
          </div>

          <div className="fh-form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange('phone')}
              className={errors.phone ? 'fh-input fh-input--error' : 'fh-input'}
              placeholder="e.g. 9876543210"
              aria-invalid={!!errors.phone}
              aria-describedby="phone-error"
            />
            {errors.phone && <span className="fh-form-error" id="phone-error">{errors.phone}</span>}
          </div>

          <div className="fh-form-group">
            <label htmlFor="address">Delivery Address</label>
            <textarea
              id="address"
              rows={3}
              value={form.address}
              onChange={handleChange('address')}
              className={errors.address ? 'fh-input fh-input--error' : 'fh-input'}
              placeholder="House / Flat No., Street, Area, City, Pincode"
              aria-invalid={!!errors.address}
              aria-describedby="address-error"
            />
            {errors.address && <span className="fh-form-error" id="address-error">{errors.address}</span>}
          </div>

          <div className="fh-form-group">
            <span className="fh-form-group__label-text">Payment Method</span>
            <div className="fh-payment-options" role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((method) => (
                <button
                  type="button"
                  key={method.value}
                  role="radio"
                  aria-checked={form.paymentMethod === method.value}
                  className={`fh-payment-option${form.paymentMethod === method.value ? ' fh-payment-option--active' : ''}`}
                  onClick={() => handleSelectPayment(method.value)}
                >
                  <span className="fh-payment-option__icon">{method.icon}</span>
                  {method.label}
                </button>
              ))}
            </div>
            {errors.paymentMethod && <span className="fh-form-error">{errors.paymentMethod}</span>}
          </div>

          <button type="submit" className="btn fh-btn-primary fh-checkout__submit" disabled={isSubmitting}>
            {isSubmitting ? 'Placing Order…' : `Place Order — ${cartItems.length} item${cartItems.length > 1 ? 's' : ''}`}
          </button>

          <Link to="/cart" className="fh-checkout__back">&larr; Back to Cart</Link>
        </form>

        <OrderSummary
          subtotal={subtotal}
          tax={tax}
          deliveryFee={deliveryFee}
          total={total}
          freeDeliveryThreshold={FREE_DELIVERY_THRESHOLD}
        />
      </div>
    </div>
  );
}
