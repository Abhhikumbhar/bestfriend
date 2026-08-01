import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatCurrency';
import './CartItem.css';

/**
 * CartItem
 * ---------------------------------------------------------------------------
 * A single row in the cart / order summary, with quantity stepper and a
 * remove button. Reads mutation functions straight from CartContext so
 * parent (Cart page) doesn't need to pass callbacks down.
 *
 * @param {object} item - { id, name, price, image, quantity }
 * ---------------------------------------------------------------------------
 */
export default function CartItem({ item }) {
  const { increment, decrement, removeFromCart } = useCart();
  const lineTotal = item.price * item.quantity;

  return (
    <div className="fh-cart-item">
      <img src={item.image} alt={item.name} className="fh-cart-item__image" />

      <div className="fh-cart-item__info">
        <h4 className="fh-cart-item__name">{item.name}</h4>
        <span className="mono-price fh-cart-item__unit-price">{formatCurrency(item.price)} each</span>
      </div>

      <div className="fh-cart-item__quantity" role="group" aria-label={`Quantity for ${item.name}`}>
        <button
          className="fh-cart-item__step"
          onClick={() => decrement(item.id)}
          aria-label={`Decrease quantity of ${item.name}`}
        >
          −
        </button>
        <span className="fh-cart-item__qty-value">{item.quantity}</span>
        <button
          className="fh-cart-item__step"
          onClick={() => increment(item.id)}
          aria-label={`Increase quantity of ${item.name}`}
        >
          +
        </button>
      </div>

      <span className="mono-price fh-cart-item__total">{formatCurrency(lineTotal)}</span>

      <button
        className="fh-btn-danger fh-cart-item__remove"
        onClick={() => removeFromCart(item.id)}
        aria-label={`Remove ${item.name} from cart`}
      >
        Remove
      </button>
    </div>
  );
}
