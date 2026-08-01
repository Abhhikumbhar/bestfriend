import './FoodCategories.css';

/**
 * FoodCategories
 * ---------------------------------------------------------------------------
 * Horizontally scrollable row of category "stamp" chips. Selecting one
 * filters the food list on the Home page.
 *
 * @param {string[]} categories
 * @param {string} activeCategory
 * @param {(category: string) => void} onSelect
 * ---------------------------------------------------------------------------
 */
export default function FoodCategories({ categories, activeCategory, onSelect }) {
  return (
    <div className="fh-categories" role="tablist" aria-label="Filter by category">
      {categories.map((category) => (
        <button
          key={category}
          role="tab"
          aria-selected={activeCategory === category}
          className={`fh-category-chip${activeCategory === category ? ' fh-category-chip--active' : ''}`}
          onClick={() => onSelect(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
