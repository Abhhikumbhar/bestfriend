import { formatCurrency } from '../../utils/formatCurrency';
import './OrderSummary.css';

/**
 * OrderSummary
 * ---------------------------------------------------------------------------
 * Receipt-styled breakdown of subtotal, tax, delivery fee and total.
 * Used on both the Cart page and the Checkout page so totals are always
 * presented consistently.
 *
 * @param {number} subtotal
 * @param {number} tax
 * @param {number} deliveryFee
 * @param {number} total
 * @param {number} freeDeliveryThreshold
 * @param {React.ReactNode} [children] - optional slot for a CTA button
 * ---------------------------------------------------------------------------
 */
export default function OrderSummary({ subtotal, tax, deliveryFee, total, freeDeliveryThreshold, children }) {
  const qualifiesForFreeDelivery = deliveryFee === 0 && subtotal > 0;

  return (
    <div className="fh-order-summary ticket-surface">
      <h3 className="fh-order-summary__title">Order Summary</h3>

      <div className="fh-order-summary__row">
        <span>Subtotal</span>
        <span className="mono-price">{formatCurrency(subtotal)}</span>
      </div>
      <div className="fh-order-summary__row">
        <span>Tax (5%)</span>
        <span className="mono-price">{formatCurrency(tax)}</span>
      </div>
      <div className="fh-order-summary__row">
        <span>Delivery Fee</span>
        <span className="mono-price">
          {qualifiesForFreeDelivery ? 'FREE' : formatCurrency(deliveryFee)}
        </span>
      </div>

      {!qualifiesForFreeDelivery && subtotal > 0 && (
        <p className="fh-order-summary__hint">
          Add {formatCurrency(freeDeliveryThreshold - subtotal)} more for free delivery.
        </p>
      )}

      <div className="ticket-perforation" />

      <div className="fh-order-summary__row fh-order-summary__row--total">
        <span>Total</span>
        <span className="mono-price">{formatCurrency(total)}</span>
      </div>

      {children && <div className="fh-order-summary__actions">{children}</div>}
    </div>
  );
}
