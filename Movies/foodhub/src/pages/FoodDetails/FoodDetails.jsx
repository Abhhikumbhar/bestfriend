import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { foodItems } from '../../data/foodData';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatCurrency';
import EmptyState from '../../components/EmptyState/EmptyState';
import FoodCard from '../../components/FoodCard/FoodCard';
import './FoodDetails.css';

/**
 * FoodDetails
 * ---------------------------------------------------------------------------
 * Detail view for a single food item, reached via /food/:id. Lets the user
 * pick a quantity before adding to cart, and suggests similar items from
 * the same category.
 * ---------------------------------------------------------------------------
 */
export default function FoodDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const food = foodItems.find((item) => item.id === Number(id));

  if (!food) {
    return (
      <div className="fh-container" style={{ padding: '4rem 0' }}>
        <EmptyState
          icon="🍽️"
          title="Dish not found"
          message="This item may have been removed from the menu."
          actionLabel="Back to Menu"
          actionTo="/"
        />
      </div>
    );
  }

  const similarItems = foodItems
    .filter((item) => item.category === food.category && item.id !== food.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    addToCart(food, quantity);
    navigate('/cart');
  };

  return (
    <div className="fh-container fh-food-details">
      <Link to="/" className="fh-food-details__back">&larr; Back to Menu</Link>

      <div className="fh-food-details__layout">
        <img src={food.image} alt={food.name} className="fh-food-details__image" />

        <div className="ticket-surface fh-food-details__panel">
          <span className="stamp-badge fh-food-details__category">{food.category}</span>
          <h1 className="fh-food-details__name">{food.name}</h1>
          <span className="fh-food-details__rating">★ {food.rating.toFixed(1)} rating</span>
          <p className="fh-food-details__description">{food.description}</p>
          <p className="fh-food-details__prep">⏱ Ready in ~{food.prepTime} minutes</p>

          <div className="ticket-perforation" />

          <div className="fh-food-details__price-row">
            <span className="mono-price fh-food-details__price">{formatCurrency(food.price)}</span>

            <div className="fh-cart-item__quantity" role="group" aria-label="Select quantity">
              <button
                className="fh-cart-item__step"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="fh-cart-item__qty-value">{quantity}</span>
              <button
                className="fh-cart-item__step"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <button className="btn fh-btn-primary fh-food-details__add" onClick={handleAddToCart}>
            Add {quantity} to Cart — {formatCurrency(food.price * quantity)}
          </button>
        </div>
      </div>

      {similarItems.length > 0 && (
        <section className="fh-food-details__similar">
          <h2>You might also like</h2>
          <div className="fh-food-grid">
            {similarItems.map((item) => (
              <FoodCard key={item.id} food={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
