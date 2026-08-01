# FoodHub — Online Food Ordering Website

A production-quality food ordering front-end built with React 18 + Vite,
React Router DOM, Bootstrap 5 (for grid/utilities), Context API + hooks for
state, and localStorage for cart/order persistence.

## Getting started

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # production build -> dist/
npm run preview   # preview the production build locally
```

## Folder structure

```
src/
  assets/            static assets (default Vite assets; add your own images here)
  components/        one folder per reusable component (JSX + co-located CSS)
    Navbar/          sticky nav, mobile menu, cart badge, dark mode toggle
    Hero/            home page hero (ticket-stub illustration)
    FoodCategories/  category filter chips
    SearchBar/       live name search input
    SortFilterBar/   price/rating sort dropdown
    FoodCard/        the food item card (ticket-styled)
    CartItem/        one row in the cart, with quantity stepper
    OrderSummary/     subtotal/tax/delivery/total breakdown, reused by Cart & Checkout
    Footer/          responsive site footer
    LoadingSpinner/  reusable loading indicator
    EmptyState/      "nothing here" illustration + CTA, reused by Cart/Orders/Search
    Toast/           toast notification stack
    ScrollToTop/     floating scroll-to-top button
    DarkModeToggle/  light/dark theme switch
  pages/             one folder per route (JSX + co-located CSS)
    Home/            category+search+sort+grid
    FoodDetails/      /food/:id detail view
    Cart/            /cart
    Checkout/        /checkout — form validation + order placement
    OrderHistory/     /orders — receipt-styled past orders
    NotFound/        catch-all 404
  data/
    foodData.js      23 dummy food items across 7 categories
  context/
    CartContext.jsx  cart state, totals, add/remove/quantity logic (persisted)
    ToastContext.jsx app-wide toast notifications
    ThemeContext.jsx light/dark theme (persisted)
  hooks/
    useLocalStorage.js  generic state<->localStorage sync hook
    useToast.js         toast queue logic (consumed by ToastContext)
  utils/
    formatCurrency.js       INR currency formatter
    validators.js           checkout form validation functions
    localStorageHelpers.js  safe JSON read/write wrappers + storage keys
  styles/
    variables.css   design tokens (color, type, spacing, shadows, dark mode)
    global.css      resets, shared "ticket" surface/perforation/stamp classes
    buttons.css     shared button variants (primary/secondary/danger)
  App.jsx           routing, providers, layout, React.lazy code-splitting
  main.jsx          app entry point, Bootstrap + global CSS imports
```

## How state flows

- **CartContext** is the single source of truth for the cart. It stores
  `cartItems` in localStorage (via `useLocalStorage`), computes
  `subtotal / tax / deliveryFee / total / itemCount` with `useMemo`, and
  exposes `addToCart / removeFromCart / increment / decrement / clearCart`.
  Tax is a flat 5%; delivery is ₹40 and becomes free above ₹500 subtotal.
- **ToastContext** wraps the app once and renders the toast stack. Any
  component — including CartContext itself — can call
  `useToastContext().showToast(message, type)`.
- **ThemeContext** persists `light`/`dark` to localStorage and sets
  `data-theme` on `<html>`, which flips the CSS variables in `variables.css`.
- **Order History**: Checkout builds an order object (id, date, items,
  totals, customer info, payment method, status) and pushes it onto the
  `foodhub_orders` localStorage array, then clears the cart and redirects
  to `/orders`.

## Design identity

The visual language is an "order ticket / receipt": food cards have a
dashed perforation between the image and details (like a ticket torn off a
pad), category labels are rendered as stamped badges, and Order History
displays real receipt-style cards with itemized breakdowns. Typography
pairs **Fraunces** (display/serif) with **Plus Jakarta Sans** (body) and
**JetBrains Mono** (prices, order IDs, timestamps) for a tactile,
till-receipt feel. Full light/dark support, mobile-first responsive layout,
and accessible focus states are built in throughout.

## Notes

- Images are served from Unsplash URLs for the demo dataset — swap
  `src/data/foodData.js` entries for your own image URLs or files in
  `src/assets/` for production use.
- This is a front-end-only implementation: "placing an order" writes to
  localStorage rather than a real backend. Swapping in a real API means
  replacing the localStorage calls in `CartContext.jsx` and
  `pages/Checkout/Checkout.jsx` with HTTP requests.
