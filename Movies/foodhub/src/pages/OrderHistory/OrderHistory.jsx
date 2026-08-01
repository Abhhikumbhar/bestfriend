import { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../../utils/localStorageHelpers';
import { formatCurrency } from '../../utils/formatCurrency';
import EmptyState from '../../components/EmptyState/EmptyState';
import './OrderHistory.css';

const PAYMENT_LABELS = { COD: 'Cash on Delivery', UPI: 'UPI', CARD: 'Card' };

/**
 * OrderHistory
 * ---------------------------------------------------------------------------
 * Reads past orders from localStorage and renders each as a receipt-styled
 * card. Clicking a receipt expands/collapses its itemized line items.
 * ---------------------------------------------------------------------------
 */
export default function OrderHistory() {
  const [orders] = useLocalStorage(STORAGE_KEYS.ORDERS, []);
  const [expandedId, setExpandedId] = useState(null);

  if (orders.length === 0) {
    return (
      <div className="fh-container" style={{ padding: '4rem 0' }}>
        <EmptyState
          icon="🧾"
          title="No orders yet"
          message="Your past orders will show up here as itemized receipts once you place one."
          actionLabel="Browse the Menu"
          actionTo="/"
        />
      </div>
    );
  }

  const toggleExpand = (orderId) => {
    setExpandedId((current) => (current === orderId ? null : orderId));
  };

  return (
    <div className="fh-container fh-orders">
      <h1 className="fh-orders__title">Order History</h1>

      <div className="fh-orders__list">
        {orders.map((order) => {
          const isExpanded = expandedId === order.id;
          const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

          return (
            <div key={order.id} className="ticket-surface fh-receipt">
              <button
                className="fh-receipt__header"
                onClick={() => toggleExpand(order.id)}
                aria-expanded={isExpanded}
              >
                <div>
                  <span className="mono-price fh-receipt__id">#{order.id}</span>
                  <span className="fh-receipt__date">
                    {new Date(order.date).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <span className={`fh-receipt__status fh-receipt__status--${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
                <span className="mono-price fh-receipt__total">{formatCurrency(order.total)}</span>
                <span className="fh-receipt__chevron">{isExpanded ? '▲' : '▼'}</span>
              </button>

              {isExpanded && (
                <div className="fh-receipt__details">
                  <div className="ticket-perforation" />

                  <p className="fh-receipt__meta">
                    <strong>{itemCount}</strong> item{itemCount > 1 ? 's' : ''} · Paid via{' '}
                    <strong>{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</strong>
                  </p>
                  <p className="fh-receipt__meta">
                    Delivered to: {order.address}
                  </p>

                  <ul className="fh-receipt__items">
                    {order.items.map((item) => (
                      <li key={item.id} className="fh-receipt__item">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="mono-price">{formatCurrency(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="ticket-perforation" />

                  <div className="fh-receipt__totals">
                    <div><span>Subtotal</span><span className="mono-price">{formatCurrency(order.subtotal)}</span></div>
                    <div><span>Tax</span><span className="mono-price">{formatCurrency(order.tax)}</span></div>
                    <div><span>Delivery</span><span className="mono-price">{order.deliveryFee === 0 ? 'FREE' : formatCurrency(order.deliveryFee)}</span></div>
                    <div className="fh-receipt__totals-final"><span>Total</span><span className="mono-price">{formatCurrency(order.total)}</span></div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
