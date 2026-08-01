import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatCurrency';
import './FoodCard.css';

/**
 * FoodCard
 * ---------------------------------------------------------------------------
 * Displays a single food item: image, name, description, rating, price,
 * category stamp, and an Add to Cart button. Styled like a stamped kitchen
 * order ticket (dashed perforation between image and details).
 *
 * @param {object} food - a food item from foodData.js
 * ---------------------------------------------------------------------------
 */
export default function FoodCard({ food }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault(); // prevent the wrapping Link from navigating
    addToCart(food, 1);
  };

  return (
    <Link to={`/food/${food.id}`} className="fh-food-card ticket-surface">
      <div className="fh-food-card__image-wrap">
        <img src={food.image} alt={food.name} loading="lazy" className="fh-food-card__image" />
        <span className="stamp-badge fh-food-card__category">{food.category}</span>
      </div>

      <div className="ticket-perforation" />

      <div className="fh-food-card__body">
        <div className="fh-food-card__title-row">
          <h3 className="fh-food-card__name">{food.name}</h3>
          <span className="fh-food-card__rating" title={`${food.rating} out of 5`}>
            ★ {food.rating.toFixed(1)}
          </span>
        </div>

        <p className="fh-food-card__description">{food.description}</p>

        <div className="fh-food-card__footer">
          <span className="mono-price fh-food-card__price">{formatCurrency(food.price)}</span>
          <button className="btn fh-btn-primary fh-food-card__add" onClick={handleAddToCart}>
            Add +
          </button>
        </div>
        <span className="fh-food-card__prep">⏱ {food.prepTime} min</span>
      </div>
    </Link>
  );
}
