import './SortFilterBar.css';

export const SORT_OPTIONS = [
  { value: 'default', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Rating: High to Low' },
];

/**
 * SortFilterBar
 * ---------------------------------------------------------------------------
 * Dropdown to sort the visible food list by price or rating.
 * @param {string} sortBy
 * @param {(value: string) => void} onChange
 * @param {number} resultCount - shown next to the control for context
 * ---------------------------------------------------------------------------
 */
export default function SortFilterBar({ sortBy, onChange, resultCount }) {
  return (
    <div className="fh-sortbar">
      <span className="fh-sortbar__count">
        {resultCount} {resultCount === 1 ? 'item' : 'items'}
      </span>
      <label className="fh-sortbar__label">
        Sort by
        <select
          className="fh-sortbar__select"
          value={sortBy}
          onChange={(e) => onChange(e.target.value)}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
