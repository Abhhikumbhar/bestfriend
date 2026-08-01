import { useState, useMemo, useEffect } from 'react';
import Hero from '../../components/Hero/Hero';
import FoodCategories from '../../components/FoodCategories/FoodCategories';
import SearchBar from '../../components/SearchBar/SearchBar';
import SortFilterBar from '../../components/SortFilterBar/SortFilterBar';
import FoodCard from '../../components/FoodCard/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import EmptyState from '../../components/EmptyState/EmptyState';
import { foodItems, CATEGORIES } from '../../data/foodData';
import './Home.css';

/**
 * Home
 * ---------------------------------------------------------------------------
 * Landing page: hero, category filter, search, sort, and the responsive
 * food grid. All filtering/sorting is derived state computed with useMemo
 * so it recalculates only when a dependency actually changes.
 *
 * A short simulated loading state is included so LoadingSpinner has a
 * real purpose (mirrors an API call in a production app).
 * ---------------------------------------------------------------------------
 */
export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  // Simulate an initial data fetch.
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const visibleFoods = useMemo(() => {
    let result = [...foodItems];

    if (activeCategory !== 'All') {
      result = result.filter((food) => food.category === activeCategory);
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter((food) => food.name.toLowerCase().includes(q));
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break; // 'default' keeps the original catalog order
    }

    return result;
  }, [activeCategory, query, sortBy]);

  return (
    <>
      <Hero />

      <section className="fh-container fh-menu-section" id="menu">
        <div className="fh-menu-section__controls">
          <SearchBar query={query} onChange={setQuery} />
        </div>

        <FoodCategories
          categories={CATEGORIES}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />

        <SortFilterBar sortBy={sortBy} onChange={setSortBy} resultCount={visibleFoods.length} />

        {isLoading ? (
          <LoadingSpinner label="Firing up the kitchen…" />
        ) : visibleFoods.length === 0 ? (
          <EmptyState
            icon="🔎"
            title="No dishes found"
            message="Try a different search term or category filter."
          />
        ) : (
          <div className="fh-food-grid">
            {visibleFoods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
