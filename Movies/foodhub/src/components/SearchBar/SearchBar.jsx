import './SearchBar.css';

/**
 * SearchBar
 * ---------------------------------------------------------------------------
 * Controlled text input for live-filtering the food list by name.
 * Parent (Home page) owns the `query` state; this component is presentational.
 * ---------------------------------------------------------------------------
 */
export default function SearchBar({ query, onChange }) {
  return (
    <div className="fh-search">
      <span className="fh-search__icon" aria-hidden="true">🔍</span>
      <input
        type="search"
        className="fh-search__input"
        placeholder="Search for pizza, burgers, biryani…"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search food by name"
      />
      {query && (
        <button className="fh-search__clear" onClick={() => onChange('')} aria-label="Clear search">
          &times;
        </button>
      )}
    </div>
  );
}
